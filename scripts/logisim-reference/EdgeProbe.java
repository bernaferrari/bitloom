// Synchronous in-process reference measurements. Loading, reset, tracing and
// process startup stay outside the timer. Each run starts in fresh circuit state.
import com.cburch.logisim.circuit.CircuitState;
import com.cburch.logisim.data.Location;
import com.cburch.logisim.file.Loader;
import com.cburch.logisim.file.LogisimFile;
import com.cburch.logisim.instance.StdAttr;
import com.cburch.logisim.proj.Project;
import com.cburch.logisim.std.wiring.Pin;
import java.io.File;
import java.util.TreeMap;

public class EdgeProbe {
  private static String sample(CircuitState state, TreeMap<String, Location> pins) {
    return String.join("\t", pins.values().stream()
        .map(at -> state.getValue(at).toHexString()).toList());
  }

  public static void main(String[] args) {
    try {
      com.cburch.logisim.Main.headless = true;
      var file = LogisimFile.load(new File(args[0]), new Loader(null));
      var project = new Project(file);
      var root = file.getMainCircuit();
      var pins = new TreeMap<String, Location>();
      for (var component : root.getNonWires()) {
        if (component.getFactory() != Pin.FACTORY) continue;
        var attrs = component.getAttributeSet();
        if (attrs.getValue(Pin.ATTR_TYPE) == Pin.INPUT) continue;
        var name = attrs.getValue(StdAttr.LABEL);
        if (pins.put(name, component.getLocation()) != null) throw new Exception("Duplicate " + name);
      }
      if (pins.isEmpty()) throw new Exception("No output pins in " + root.getName());
      int edges = Integer.parseInt(args[1]);
      int warmup = Integer.parseInt(args[2]);
      int measured = Integer.parseInt(args[3]);
      System.out.println(String.join("\t", pins.keySet()));
      String last = "";
      for (int run = -1; run < warmup + measured; run++) {
        var state = new CircuitState(project, root, null, Thread.currentThread());
        var sim = state.getPropagator();
        sim.propagate();
        if (sim.isOscillating()) throw new Exception("Unstable at reset");
        if (run == -1) System.out.println(sample(state, pins));
        long start = System.nanoTime();
        for (int i = 1; i <= edges; i++) {
          sim.toggleClocks();
          sim.propagate();
          if (sim.isOscillating()) throw new Exception("Unstable at edge " + i);
          if (run == -1) System.out.println(sample(state, pins));
        }
        long elapsed = System.nanoTime() - start;
        if (run == -1) last = sample(state, pins);
        else if (!last.equals(sample(state, pins))) throw new Exception("Run diverged");
        if (run >= warmup) System.out.println(elapsed / 1e6);
      }
    } catch (Throwable error) {
      error.printStackTrace();
      System.exit(1);
    }
    System.exit(0);
  }
}
