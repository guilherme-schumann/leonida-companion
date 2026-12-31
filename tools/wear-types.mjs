// What kind of clothing a guide page is about.
/** First match wins. */
export const TYPES = [
  ['piercing', /pierc|grillz/], ['eyewear', /eyewear|sunglasses/], ['mask', /masks/], ['jewelry', /jewelry|necklace|bracelet|watches/], ['swim', /bikini|swim|sarong/],
  ['shoes', /sneaker|shoes|boots|heels|stiletto|sandal|slide|slip-on|flip-flop|flats|espadrille|ugglies|high-top|low-top/], ['headwear', /caps|hats|headwear|visor|fedora|beanie|headscar|bandana|headphone/],
  ['jacket', /jacket|blazer|gilet|cardigan/], ['underwear', /(^|-)bras$|bralette|lingerie|corset|bustier/], ['onepiece', /dress(es)?$|bodysuit|jumpsuit|overalls/], ['bottom', /pants|jeans|shorts|skirt|legging|denim$|cutoffs/],
  ['top', /shirt|top|hoodie|sweatshirt|blouse|camisole|jersey|tank|layers|merch/], ['other', /./],
];
