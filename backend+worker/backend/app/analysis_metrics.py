"""Request-scoped metrics; prices are explicit USD rates, never guessed."""
from contextvars import ContextVar
from contextlib import contextmanager
from datetime import datetime, timezone
from functools import wraps
import json
import logging
import os
from time import perf_counter
from uuid import uuid4

current = ContextVar('analysis_metrics', default=None)
# Public list prices checked 2026-11-03; OCR estimate excludes monthly free tier.
DEFAULT_PRICES = {
    'anthropic/claude-sonnet-5-5': dict(input=2, output=10, cache_read=0.10, cache_write=2.50),
    'anthropic/claude-sonnet-4-6': dict(input=3, output=15, cache_read=0.30, cache_write=3.75),
    'openai/gpt-5-nano': dict(input=0.05, output=0.40, cache_read=0.005),
    'openai/gpt-5-nano-2025-08-07': dict(input=0.05, output=0.40, cache_read=0.005),
    'openai/gpt-5.4-nano': dict(input=0.20, output=1.25, cache_read=0.02),
    'openai/gpt-5.4-nano-2026-03-17': dict(input=0.20, output=1.25, cache_read=0.02),
    'google/text_detection': dict(unit=0.0015),
}
node_name = ContextVar('analysis_node', default=None)


class Metrics:
    def __init__(self):
        self.data = dict(request_id=str(uuid4()), started_at=datetime.now(timezone.utc).isoformat(),
                         status='running', steps=[], repairs=[], api_calls=[])
        self.started = perf_counter()
        self.pending = {}

    def finish(self, status, error=None):
        self.data.update(status=status, error=error, backend_e2e_seconds=perf_counter()-self.started)
        calls = self.data['api_calls']
        self.data['known_cost_usd'] = sum(c['cost_usd'] or 0 for c in calls)
        self.data['cost_complete'] = bool(calls) and all(c['cost_usd'] is not None for c in calls)
        for kind in ('algo', 'vis'):
            repairs = [r for r in self.data['repairs'] if r['kind'] == kind]
            self.data[kind + '_repair_counts'] = dict(called=len(repairs),
                passed=sum(r['outcome'] == 'passed' for r in repairs),
                failed=sum(r['outcome'] == 'failed' for r in repairs),
                unevaluated=sum(r['outcome'] == 'unevaluated' for r in repairs))


@contextmanager
def step(name):
    start = perf_counter()
    status = 'success'
    error = None
    try:
        yield
    except BaseException as exc:
        status, error = 'failed', str(exc)
        raise
    finally:
        m = current.get()
        if m:
            m.data['steps'].append(dict(name=name, seconds=perf_counter()-start, status=status, error=error))


def measured_node(name, fn):
    @wraps(fn)
    def run(state):
        m = current.get()
        token = node_name.set(name)
        kind = 'algo' if 'algo_code' in name else 'vis'
        if m and name.startswith('fix_'):
            repair = dict(kind=kind, attempt=1+sum(r['kind'] == kind for r in m.data['repairs']),
                          before_error=state.get(kind+'_error_message', ''), after_error=None,
                          outcome='unevaluated')
            m.data['repairs'].append(repair)
            m.pending[kind] = repair
        try:
            with step(name):
                result = fn(state)
            if m and name.startswith('evaluate_') and kind in m.pending:
                repair = m.pending.pop(kind)
                error = result.get(kind+'_error_message', '')
                repair.update(after_error=error, outcome='failed' if error else 'passed')
            return result
        finally:
            node_name.reset(token)
    return run


def record_api(provider, model, usage, seconds, status='success', error=None):
    m = current.get()
    if not m:
        return
    # JSON mapping: provider/model -> input/output/cache_read/cache_write per million,
    # or unit for OCR. Cache creation/read tokens must not be charged as regular input.
    try:
        prices = {**DEFAULT_PRICES, **json.loads(os.getenv('ANALYSIS_API_PRICES_JSON', '{}'))}
    except (ValueError, TypeError):
        prices = DEFAULT_PRICES
        logging.getLogger('uvicorn.error').warning('Invalid ANALYSIS_API_PRICES_JSON; using default rates')
    rates = prices.get(provider+'/'+model)
    cost = None
    if rates is not None and usage is not None:
        if all(key in rates for key, value in usage.items() if value):
            cost = sum(value * rates.get(key, 0) / (1 if key == 'unit' else 1_000_000)
                       for key, value in usage.items())
    m.data['api_calls'].append(dict(provider=provider, model=model, node=node_name.get(),
        usage=usage, seconds=seconds, status=status, error=error, cost_usd=cost,
        price_basis='public_list_estimate_excluding_discounts_and_free_tier',
        rates_usd=rates, priced_at=datetime.now(timezone.utc).isoformat()))


def invoke_structured(llm, schema, messages):
    start = perf_counter()
    try:
        result = llm.with_structured_output(schema, include_raw=True).invoke(messages)
    except Exception as exc:
        record_api('openai', llm.model_name, None, perf_counter()-start, 'failed', str(exc))
        raise
    raw = result['raw']
    usage = raw.usage_metadata
    normalized = None
    if usage:
        cached = usage.get('input_token_details', {}).get('cache_read', 0)
        normalized = dict(input=usage['input_tokens']-cached, output=usage['output_tokens'], cache_read=cached)
    record_api('openai', raw.response_metadata.get('model_name', llm.model_name), normalized, perf_counter()-start)
    if result.get('parsing_error'):
        raise result['parsing_error']
    if result['parsed'] is None:
        raise RuntimeError('OpenAI returned no parsed result')
    return result['parsed']
