// Independently authored interoperability probe. Runs an external JAR; no upstream source copied.
import com.cburch.logisim.comp.ComponentFactory;
import com.cburch.logisim.data.Attribute;
import com.cburch.logisim.data.Location;

public class PortProbe {
  @SuppressWarnings({"unchecked", "rawtypes"})
  public static void main(String[] args) throws Exception {
    for (String spec : args) {
      String[] parts = spec.split(":", 2);
      Class<?> type = Class.forName("com.cburch.logisim.std." + parts[0]);
      ComponentFactory factory;
      try {
        var field = type.getDeclaredField("FACTORY");
        field.setAccessible(true);
        factory = (ComponentFactory) field.get(null);
      } catch (NoSuchFieldException absentSingleton) {
        factory = (ComponentFactory) type.getConstructor().newInstance();
      }
      var attrs = factory.createAttributeSet();
      if (parts.length > 1) {
        for (String assignment : parts[1].split(",")) {
          String[] pair = assignment.split("=", 2);
          Attribute attr = attrs.getAttribute(pair[0]);
          if (attr == null) throw new IllegalArgumentException("Unknown attribute " + pair[0]);
          attrs.setValue(attr, attr.parse(pair[1]));
        }
      }
      var component = factory.createComponent(Location.create(0, 0, true), attrs);
      System.out.println("component\t" + spec);
      for (var end : component.getEnds()) {
        var point = end.getLocation();
        System.out.println("port\t" + point.getX() + "\t" + point.getY() + "\t" + end.getType());
      }
    }
  }
}
