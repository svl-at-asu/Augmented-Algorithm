python_template = """
# import visualization libraries {
from algorithm_visualizer import Tracer, LogTracer, Layout, VerticalLayout, Randomize
<imports> # You need to add other visualization library imports here.
# }
<imports> # Other imports

# define tracer variables {
# You need to define the tracer variables here.
logger = LogTracer()
<stub>
Layout.setRoot(VerticalLayout([<stub>, logger]))
# }

# input {
input_data = <stub>
# }

# set input data to tracers {
<stub>
logger.println(f"original data: {{input_data}}")
Tracer.delay()
# } 

# Here you need to add the algorithm code
# In this code, you need to add visualization codes and Traceability Logging code to describe what the code is doing.
<stub>

# You must call and execute the created algorithm function here.
<stub> 
"""

javascript_template = """
// No need to import visualization libraries for javascript.

// define tracer variables {
// You need to define the tracer variables here.
const logger = new LogTracer();
<stub>
Layout.setRoot(new VerticalLayout([<stub>, logger]));
// }

// input {
const input_data = <stub>;
// }

// set input data to tracers {
<stub>
logger.println(`original data: ${{input_data}}`)
Tracer.delay()
// } 

// Here you need to add the algorithm code
// In this code, you need to add visualization codes and Traceability Logging code to describe what the code is doing.
<stub>

// You must call and execute the created algorithm function here.
<stub>

// export {
module.exports = JSON.stringify(Commander.commands);
// }
"""

TEMPLATE_CODE = {"Python": python_template, "JavaScript": javascript_template}
