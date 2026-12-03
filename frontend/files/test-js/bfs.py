from algorithm_visualizer import (
    Tracer,
    LogTracer,
    Layout,
    VerticalLayout,
    Randomize,
    GraphTracer,
)
from collections import deque

# define tracer variables {
logger = LogTracer()
graph_tracer = GraphTracer("test").directed(False).weighted(True)

Layout.setRoot(VerticalLayout([graph_tracer, logger]))
# }

# input {
# Generate a random graph with 6 nodes
num_nodes = 6
random_graph_data = Randomize.Graph(
    {"N": num_nodes, "ratio": 0.3, "directed": False, "weighted": False}
)
# }

logger.println(f"random_data: {random_graph_data}")

# set input data to tracers {
graph_tracer.set(random_graph_data)
graph_tracer.layoutCircle()
# graph_tracer.directed(False)
# graph_tracer.weighted(True)

# Convert the adjacency matrix to the format expected by the BFS algorithm
G = {"V": [], "Adj": {}}
for i in range(num_nodes):
    node = {"id": i, "color": "WHITE", "d": float("inf"), "parent": None}
    G["V"].append(node)
    G["Adj"][i] = []  # Use node ID as key instead of node object

for i in range(num_nodes):
    for j in range(num_nodes):
        if random_graph_data[i][j]:
            G["Adj"][i].append(j)  # Store node IDs instead of node objects

logger.println(f"Graph created with {num_nodes} nodes")
Tracer.delay()
# }


# @line(0) BFS(G,s)
def BFS(G, s):
    # {
    logger.println(f"@line(0) BFS(@pos(from=G, to=G), @pos(from=s, to=s['id']))")
    # }

    # @line(1) for each vertex u = G.V - {s}
    for u in G["V"]:
        if u != s:
            # {
            logger.println(
                f"@line(1) for each vertex @pos(from=u, to=u['id']) = @pos(from=G.V - {s}, to=G['V'] - s)"
            )
            # }

            # @line(2) u.color = WHITE
            # {
            logger.println(
                f"@line(2) @pos(from=u.color, to=u['id']).color = @pos(from=WHITE, to='WHITE')"
            )
            # }
            u["color"] = "WHITE"

            # @line(3) u.d = ∞
            # {
            logger.println(
                f"@line(3) @pos(from=u.d, to=u['id']).d = @pos(from=∞, to=float('inf'))"
            )
            # }
            u["d"] = float("inf")

            # @line(4) U.л = NIL
            # {
            logger.println(
                f"@line(4) @pos(from=U.л, to=u['id']).parent = @pos(from=NIL, to=None)"
            )
            # }
            u["parent"] = None
            # {
            graph_tracer.updateNode(u["id"], float("inf"))
            # }

    # @line(5) s.color = GRAY
    # {
    logger.println(
        f"@line(5) @pos(from=s.color, to=s['id']).color = @pos(from=GRAY, to='GRAY')"
    )
    # }
    s["color"] = "GRAY"
    # {
    graph_tracer.visit(s["id"])
    Tracer.delay()
    # }

    # @line(6) s.d =: 0
    # {
    logger.println(f"@line(6) @pos(from=s.d, to={s['id']}).d = @pos(from=0, to=0)")
    # }
    s["d"] = 0
    # {
    # }

    # @line(7) S.л = NIL
    # {
    logger.println(
        f"@line(7) @pos(from=S.л, to={s['id']}).parent = @pos(from=NIL, to=None)"
    )
    # }
    s["parent"] = None
    # {
    graph_tracer.updateNode(s["id"], 0)
    Tracer.delay()
    # }

    # @line(8) 2 = 0
    # {
    logger.println(f"@line(8) @pos(from=2, to=Q) = @pos(from=0, to=[])")
    # }
    Q = deque()
    # {
    Tracer.delay()
    # }

    # @line(9) ENQUEUE(Q, s)
    # {
    logger.println(f"@line(9) ENQUEUE(@pos(from=Q, to=Q), @pos(from=s, to=s['id']))")
    # }
    Q.append(s)
    # {
    logger.println(f"Queue: {[node['id'] for node in Q]}")
    Tracer.delay()
    # }

    # @line(10) while Q # 0
    while Q:
        # {
        logger.println(f"@line(10) while @pos(from=Q # 0, to=Q)")
        # }

        # @line(11) u = DEQUEUE(Q)
        # {
        logger.println(
            f"@line(11) @pos(from=u, to='node '+str(Q[0]['id'])) = DEQUEUE(@pos(from=Q, to=Q))"
        )
        # }
        u = Q.popleft()
        # {
        logger.println(f"Dequeued node {u['id']}")
        logger.println(f"Queue: {[node['id'] for node in Q]}")
        graph_tracer.select(u["id"])
        Tracer.delay()
        # }

        # @line(12) for each v = G.Adj[u]
        for v_id in G["Adj"][u["id"]]:
            # {
            logger.println(
                f"@line(12) for each @pos(from=v, to=v_id) = @pos(from=G.Adj[u], to=G['Adj'][u['id']])"
            )
            # }

            # Get the node object from the ID
            v = G["V"][v_id]

            # @line(13) if v.color == WHITE
            # {
            logger.println(
                f"@line(13) if @pos(from=v.color, to={v['color']}) == @pos(from=WHITE, to='WHITE')"
            )
            # }
            if v["color"] == "WHITE":
                # {
                logger.println(f"Node {v['id']} is WHITE, processing it")
                # }

                # @line(14) v.color = GRAY
                # {
                logger.println(
                    f"@line(14) @pos(from=v.color, to={v['id']}).color = @pos(from=GRAY, to='GRAY')"
                )
                # }
                v["color"] = "GRAY"
                # {
                Tracer.delay()
                # }

                # @line(15) v.d    u.d    1
                # {
                logger.println(
                    f"@line(15) @pos(from=v.d, to={v['id']}).d = @pos(from=u.d, to={u['d']}) + @pos(from=1, to=1)"
                )
                # }
                v["d"] = u["d"] + 1
                # {
                graph_tracer.visit(v["id"], u["id"], v["d"])
                logger.println(f"Node {v['id']} distance set to {v['d']}")
                Tracer.delay()
                # }

                # @line(16) ν.π = u
                # {
                logger.println(
                    f"@line(16) @pos(from=ν.π, to={v['id']}).parent = @pos(from=u, to={u['id']})"
                )
                # }
                v["parent"] = u
                # {
                logger.println(f"Node {v['id']} parent set to node {u['id']}")
                Tracer.delay()
                # }

                # @line(17) ENQUEUE(Q, v)
                # {
                logger.println(
                    f"@line(17) ENQUEUE(@pos(from=Q, to=Q), @pos(from=v, to={v['id']})"
                )
                # }
                Q.append(v)
                # {
                logger.println(f"Enqueued node {v['id']}")
                logger.println(f"Queue: {[node['id'] for node in Q]}")
                # Tracer.delay()
                # }
            # {
            else:
                logger.println(f"Node {v['id']} is not WHITE, skipping")
                graph_tracer.visit(v["id"], u["id"])
                # Tracer.delay()
            # }

        # @line(18) u.color = BLACK
        # {
        logger.println(
            f"@line(18) u@pos(from=u, to={u['id']}).color = @pos(from=BLACK, to='BLACK')"
        )
        # }
        u["color"] = "BLACK"
        # {
        graph_tracer.leave(u["id"])
        Tracer.delay()
        # }


# Start BFS from the first node
BFS(G, G["V"][0])
