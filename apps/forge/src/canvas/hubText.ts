/** Words printed on the Workshop floor, shared by the 2D and 3D views. */
export const SUPPLY = { en: "Supply", pt: "Entrada", fr: "Entrée", hi: "आपूर्ति", "zh-TW": "供應", "zh-CN": "供应" };
export const DELIVERY = { en: "Delivery", pt: "Entrega", fr: "Livraison", hi: "डिलीवरी", "zh-TW": "交貨", "zh-CN": "交货" };
export const ORDER = { en: "Order", pt: "Pedido", fr: "Commande", hi: "ऑर्डर", "zh-TW": "訂單", "zh-CN": "订单" };
export const DIE = { en: "Die", pt: "Chip", fr: "Puce", hi: "डाई", "zh-TW": "晶粒", "zh-CN": "晶粒" };
export const TOO_BIG = { en: "too big", pt: "grande demais", fr: "trop grand", hi: "बहुत बड़ा", "zh-TW": "太大", "zh-CN": "太大" };
/** Text length in Latin letters: a Chinese character takes the room of two. */
export const wide = (s: string) => [...s].reduce((n, c) => n + (c > "\u2e80" ? 2 : 1), 0);
