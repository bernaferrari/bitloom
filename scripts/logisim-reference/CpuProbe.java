// Compare live signals on exported CPUs using the independent reference simulator.
// Run as Java source with the pinned Logisim-evolution JAR on the classpath.
import com.cburch.logisim.circuit.CircuitState;
import com.cburch.logisim.data.Location;
import com.cburch.logisim.file.Loader;
import com.cburch.logisim.file.LogisimFile;
import com.cburch.logisim.instance.StdAttr;
import com.cburch.logisim.proj.Project;
import java.io.File;
import java.util.TreeMap;

public class CpuProbe {
  public static void main(String[] args) {
    try {
      com.cburch.logisim.Main.headless = true;
      var file = LogisimFile.load(new File(args[0]), new Loader(null));
      var state = new CircuitState(new Project(file), file.getMainCircuit(), null, Thread.currentThread());
      var signals = new TreeMap<String, Location>();
      for (var component : state.getCircuit().getNonWires()) {
        if (component.getFactory().getName().equals("Tunnel")) {
          signals.put(component.getAttributeSet().getValue(StdAttr.LABEL), component.getLocation());
        }
      }
      System.out.println(String.join("\t", signals.keySet()));
      var sim = state.getPropagator();
      for (int edge = 0; edge < Integer.parseInt(args[1]); edge++) {
        sim.propagate();
        if (sim.isOscillating()) throw new IllegalStateException("Oscillation at edge " + edge);
        System.out.println(String.join("\t", signals.values().stream()
            .map(location -> state.getValue(location).toHexString()).toList()));
        sim.toggleClocks();
      }
    } catch (Exception e) {
      e.printStackTrace();
      System.exit(1);
    }
    System.exit(0);
  }
}
