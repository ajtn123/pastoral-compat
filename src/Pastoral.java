// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Optional import only. Keep upstream color images in the user's Pastoral archive.
import java.util.HexFormat;
import java.util.zip.ZipFile;
import javax.imageio.ImageIO;

class Pastoral {
    public static void main(String[] args) throws Exception {
        ImageIO.setUseCache(false);
        var hex = HexFormat.of();
        String prefix = "assets/minecraft/textures/block/";
        try (var pack = new ZipFile(args[0])) {
            for (var entry : pack.stream().toList()) {
                String path = entry.getName();
                if (!path.startsWith(prefix) || !path.endsWith(".png")) continue;
                String id = path.substring(prefix.length(), path.length() - 4);
                if (id.contains("/")) continue;
                try (var in = pack.getInputStream(entry)) {
                    var image = ImageIO.read(in);
                    if (image.getWidth() != 16 || image.getHeight() != 16) continue;
                    var row = new StringBuilder(id).append(' ');
                    for (int pixel : image.getRGB(0, 0, 16, 16, null, 0, 16))
                        row.append(hex.toHexDigits(pixel));
                    System.out.println(row);
                }
            }
        }
    }
}
