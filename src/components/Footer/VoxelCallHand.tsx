import { VoxelImage } from "../VoxelImage/VoxelImage";
import artwork from "./call-hand.jpeg";
import s from "./Footer.module.scss";

const handSettings = {
  columns: 112,
  rows: 112,
  widthScale: 1,
  heightScale: 1,
  crop: { x: 0.06, y: 0.2, width: 0.8, height: 0.8 },
  minLight: 26 / 255,
  sourceAccents: true,
};

export function VoxelCallHand() {
  return (
    <VoxelImage
      src={artwork.src}
      settings={handSettings}
      className={s.handFrame}
    />
  );
}
