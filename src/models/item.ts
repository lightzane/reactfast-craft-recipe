/**
 * Item represents anything that can exist in the game —
 * either a raw crop (like a Tomato) or a crafted good (like Bread).
 *
 * Crops have a growAmount (so they can grow via a "Grow" button click).
 * Crafted items do NOT have a growAmount, since they only come from crafting.
 */
export class Item {
  id: string; // UUID, generated automatically
  name: string; // e.g. "Tomato"
  imageUrl: string; // link to an image of the item
  growAmount?: number; // how much quantity increases per "Grow" click. Optional — only crops have this.

  constructor(data: { name: string; imageUrl: string; growAmount?: number }) {
    this.id = crypto.randomUUID();
    this.name = data.name;
    this.imageUrl = data.imageUrl;
    this.growAmount = data.growAmount;
  }
}
