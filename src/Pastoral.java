// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Import the pinned artwork, connection tables and models used by the generator.
import java.util.Base64;
import java.util.HexFormat;
import java.util.Properties;
import java.util.TreeSet;
import java.util.zip.ZipFile;
import javax.imageio.ImageIO;

class Pastoral {
    public static void main(String[] args) throws Exception {
        ImageIO.setUseCache(false);
        var hex = HexFormat.of();
        String prefix = "assets/minecraft/textures/block/";
        String ctm = "assets/minecraft/optifine/ctm/";
        try (var pack = new ZipFile(args[0])) {
            for (int i = 1; i < args.length; i++) {
                var model = pack.getEntry("assets/minecraft/models/block/" + args[i] + ".json");
                try (var in = pack.getInputStream(model)) {
                    System.out.println("@" + args[i] + " " + Base64.getEncoder().encodeToString(in.readAllBytes()));
                }
            }
            for (var entry : pack.stream().toList()) {
                String path = entry.getName();
                if (!path.startsWith(prefix) && !path.startsWith(ctm)) continue;
                String id = path.startsWith(ctm) ? "ctm/" + path.substring(ctm.length()) : path.substring(prefix.length());
                if (!path.startsWith(ctm) && id.contains("/")) continue;
                try (var in = pack.getInputStream(entry)) {
                    if (path.endsWith(".properties")) {
                        var rules = new Properties();
                        rules.load(in);
                        for (String key : new TreeSet<>(rules.stringPropertyNames()))
                            System.out.println(id + " " + key + " " + rules.getProperty(key).trim());
                        continue;
                    }
                    if (!path.endsWith(".png")) continue;
                    var image = ImageIO.read(in);
                    if (image.getWidth() != 16 || image.getHeight() != 16) continue;
                    var row = new StringBuilder(id.substring(0, id.length() - 4)).append(' ');
                    // Minecraft reads the samples of grey PNGs directly. ImageIO's
                    // getRGB would apply a second grey-to-sRGB transfer curve.
                    var data = image.getRaster();
                    boolean grey = image.getColorModel().getNumColorComponents() == 1;
                    for (int y = 0; y < 16; y++) for (int x = 0; x < 16; x++) {
                        int argb = image.getRGB(x, y);
                        if (grey) argb = (argb & 0xff000000) | data.getSample(x, y, 0) * 0x010101;
                        row.append(hex.toHexDigits(argb));
                    }
                    System.out.println(row);
                }
            }
        }
    }
}
