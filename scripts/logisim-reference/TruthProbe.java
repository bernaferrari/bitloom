// Independently authored black-box file/simulator probe. No upstream source copied.
import java.io.File;
import java.util.TreeMap;
import com.cburch.logisim.comp.Component;
import com.cburch.logisim.file.Loader;
import com.cburch.logisim.proj.Project;
import com.cburch.logisim.circuit.CircuitState;
import com.cburch.logisim.std.wiring.Pin;
import com.cburch.logisim.instance.StdAttr;
import com.cburch.logisim.data.Value;

public class TruthProbe {
  public static void main(String[] args) {
    try {
      run(args);
      // Project owns simulator threads; terminate them after the synchronous probe.
      System.exit(0);
    } catch (Throwable error) {
      error.printStackTrace(System.err);
      System.exit(1);
    }
  }

  private static void run(String[] args) throws Exception {
    if (args.length < 2) throw new IllegalArgumentException("file.circ circuit:A=0,B=1 ...");
    com.cburch.logisim.Main.headless = true;
    var file = new Loader(null).openLogisimFile(new File(args[0]));
    if (file == null) throw new IllegalArgumentException("File was not loaded");
    var project = new Project(file);
    for (int row = 1; row < args.length; row++) {
      var spec = args[row].split(":", 2);
      if (spec.length != 2) throw new IllegalArgumentException("Missing circuit or inputs");
      var circuit = file.getCircuit(spec[0]);
      if (circuit == null) throw new IllegalArgumentException("Unknown circuit " + spec[0]);
      var inputs = new TreeMap<String, Component>();
      var outputs = new TreeMap<String, Component>();
      for (var component : circuit.getNonWires()) {
        if (component.getFactory() != Pin.FACTORY) continue;
        var attrs = component.getAttributeSet();
        var label = attrs.getValue(StdAttr.LABEL);
        if (label == null || !label.matches("[A-Za-z_][A-Za-z0-9_]*"))
          throw new IllegalArgumentException("Pins need unique identifier labels");
        if (attrs.getValue(StdAttr.WIDTH).getWidth() != 1)
          throw new IllegalArgumentException("This probe measures scalar pins only");
        if (inputs.containsKey(label) || outputs.containsKey(label))
          throw new IllegalArgumentException("Duplicate pin " + label);
        (attrs.getValue(Pin.ATTR_TYPE) == Pin.INPUT ? inputs : outputs).put(label, component);
      }
      if (outputs.isEmpty()) throw new IllegalArgumentException("No output pins");
      var drives = new TreeMap<String, String>();
      if (!spec[1].isEmpty()) for (var assignment : spec[1].split(",")) {
        var pair = assignment.split("=", -1);
        if (pair.length != 2 || !pair[1].matches("[01]") || drives.put(pair[0], pair[1]) != null)
          throw new IllegalArgumentException("Invalid or duplicate input " + assignment);
      }
      if (!drives.keySet().equals(inputs.keySet()))
        throw new IllegalArgumentException("Input labels differ: expected " + inputs.keySet());
      // Each combinational vector starts fresh; no sequential-state parity is claimed.
      var state = CircuitState.createRootState(project, circuit, Thread.currentThread());
      for (var input : inputs.entrySet()) {
        Pin.FACTORY.driveInputPin(state.getInstanceState(input.getValue()),
            Value.createKnown(1, Integer.parseInt(drives.get(input.getKey()))));
      }
      state.getPropagator().propagate();
      if (state.getPropagator().isOscillating()) throw new IllegalStateException("Oscillation");
      var result = new StringBuilder(Integer.toString(row - 1));
      for (var output : outputs.entrySet()) {
        var value = Pin.FACTORY.getValue(state.getInstanceState(output.getValue())).toBinaryString();
        if (!value.matches("[01]")) throw new IllegalStateException("Unsettled output " + output.getKey() + "=" + value);
        result.append('\t').append(output.getKey()).append('=').append(value);
      }
      System.out.println(result);
    }
  }
}
