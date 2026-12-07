export const homePhoneOptions = {
  'samsung-galaxy-s25-ultra': {
    configurations: [
      { ramGb: 12, storageGb: 256 },
      { ramGb: 12, storageGb: 512 },
      { ramGb: 12, storageGb: 1024 },
    ],
    colors: ['Titanium Silverblue', 'Titanium Black', 'Titanium Gray', 'Titanium Whitesilver', 'Titanium Jetblack', 'Titanium Jadegreen', 'Titanium Pinkgold'],
    colorImages: {
      'Titanium Silverblue': 'https://images.samsung.com/is/image/samsung/assets/in/2501/smartphones/galaxy-s25-ultra/specs/163x346_Titanium_Silverblue_P3.jpg?$163_346_PNG$',
      'Titanium Black': 'https://images.samsung.com/is/image/samsung/assets/in/2501/smartphones/galaxy-s25-ultra/specs/163x346_Titanium_Black_P3.jpg?$163_346_PNG$',
      'Titanium Gray': 'https://images.samsung.com/is/image/samsung/assets/in/2501/smartphones/galaxy-s25-ultra/specs/163x346_Titanium_Gray_P3.jpg?$163_346_PNG$',
      'Titanium Whitesilver': 'https://images.samsung.com/is/image/samsung/assets/in/2501/smartphones/galaxy-s25-ultra/specs/163x346_Titanium_Whitesilver_P3.jpg?$163_346_PNG$',
      'Titanium Jetblack': 'https://images.samsung.com/is/image/samsung/assets/in/2501/smartphones/galaxy-s25-ultra/specs/163x346_Titanium_Jetblack_P3.jpg?$163_346_PNG$',
      'Titanium Jadegreen': 'https://images.samsung.com/is/image/samsung/assets/in/2501/smartphones/galaxy-s25-ultra/specs/163x346_Titanium_Jadegreen_P3.jpg?$163_346_PNG$',
      'Titanium Pinkgold': 'https://images.samsung.com/is/image/samsung/assets/in/2501/smartphones/galaxy-s25-ultra/specs/163x346_Titanium_Pinkgold_P3.jpg?$163_346_PNG$',
    },
    sourceUrl: 'https://www.samsung.com/in/smartphones/galaxy-s25-ultra/specs/',
  },
  'google-pixel-9-pro': {
    configurations: [
      { ramGb: 16, storageGb: 256 },
      { ramGb: 16, storageGb: 512 },
    ],
    colors: ['Porcelain', 'Rose Quartz', 'Hazel', 'Obsidian'],
    sourceUrl: 'https://support.google.com/pixelphone/answer/7158570?hl=en-IN',
  },
  'oneplus-13': {
    configurations: [
      { ramGb: 12, storageGb: 256, price: 69999 },
      { ramGb: 16, storageGb: 512, price: 76999 },
      { ramGb: 24, storageGb: 1024, price: 89999, colors: ['Black Eclipse'] },
    ],
    colors: ['Arctic Dawn', 'Black Eclipse', 'Midnight Ocean'],
    colorImages: {
      'Arctic Dawn': 'https://oasis.opstatics.com/content/dam/oasis/page/2024/global/phones/13/specs/13-white.png',
      'Black Eclipse': 'https://oasis.opstatics.com/content/dam/oasis/page/2024/global/phones/13/specs/13-black.png',
      'Midnight Ocean': 'https://oasis.opstatics.com/content/dam/oasis/page/2024/global/phones/13/specs/13-blue.png',
    },
    priceLabel: 'OnePlus India MRP',
    priceVerifiedAt: '2026-10-29',
    sourceUrl: 'https://www.oneplus.in/13/specs',
  },
  'apple-iphone-16-pro': {
    configurations: [
      { storageGb: 128 },
      { storageGb: 256 },
      { storageGb: 512 },
      { storageGb: 1024 },
    ],
    colors: ['Black Titanium', 'White Titanium', 'Natural Titanium', 'Desert Titanium'],
    sourceUrl: 'https://support.apple.com/en-in/121031',
  },
  'motorola-edge-50-fusion': {
    configurations: [
      { ramGb: 8, storageGb: 128 },
      { ramGb: 12, storageGb: 256 },
    ],
    colors: ['Forest Blue', 'Hot Pink', 'Marshmallow Blue'],
  },
  'oneplus-13r': {
    configurations: [
      { ramGb: 12, storageGb: 256, price: 42999 },
      { ramGb: 16, storageGb: 512, price: 49999 },
    ],
    colors: ['Astral Trail', 'Nebula Noir'],
    colorImages: {
      'Astral Trail': 'https://oasis.opstatics.com/content/dam/oasis/page/2024/global/phones/13r/specs/13R-Trail.png',
      'Nebula Noir': 'https://oasis.opstatics.com/content/dam/oasis/page/2024/global/phones/13r/specs/13R-Noir.png',
    },
    priceLabel: 'OnePlus India MRP',
    priceVerifiedAt: '2026-10-29',
    sourceUrl: 'https://www.oneplus.in/13r/specs',
  },
  'oppo-reno14-pro-5g': {
    configurations: [
      { ramGb: 12, storageGb: 256 },
      { ramGb: 12, storageGb: 512 },
    ],
    colors: ['Pearl White', 'Titanium Grey'],
    colorImages: {
      'Pearl White': 'https://www.oppo.com/content/dam/oppo/product-asset-library/reno/reno14-series/in/reno14-pro/white-grey/v1/assets/images-color-in-s1-img-0-pad.jpg',
      'Titanium Grey': 'https://www.oppo.com/content/dam/oppo/product-asset-library/reno/reno14-series/in/reno14-pro/white-grey/v1/assets/images-color-in-s1-img-1-pad.jpg',
    },
    sourceUrl: 'https://www.oppo.com/in/smartphones/series-reno/reno14-pro/specs/',
  },
  'iqoo-neo-10': {
    configurations: [
      { ramGb: 8, storageGb: 128 },
      { ramGb: 8, storageGb: 256 },
      { ramGb: 12, storageGb: 256 },
      { ramGb: 16, storageGb: 512 },
    ],
    colors: ['Inferno Red', 'Titanium Chrome', 'Alpine White', 'Asphalt Black'],
    sourceUrl: 'https://shop.iqoo.com/in/product/2063?skuId=8452',
  },
  'vivo-x300-pro': {
    configurations: [{ ramGb: 16, storageGb: 512 }],
    colors: ['Dune Gold', 'Elite Black'],
    sourceUrl: 'https://www.vivo.com/in/products/x300-pro',
  },
  'apple-iphone-18-pro-max': {
    configurations: [
      { storageGb: 256 },
      { storageGb: 512 },
      { storageGb: 1024 },
      { storageGb: 2048 },
    ],
    colors: ['Black', 'Silver', 'Glacier', 'Burgundy'],
    sourceUrl: 'https://www.apple.com/in/iphone-18-pro/specs/',
  },
  'motorola-edge-70-fusion': {
    configurations: [
      { ramGb: 8, storageGb: 128 },
      { ramGb: 12, storageGb: 256 },
    ],
    colors: ['Pantone Blue Surf', 'Pantone Country Air', 'Pantone Silhouette'],
    sourceUrl: 'https://motorola-mobility-en-in--tst1.custhelp.com/app/answers/detail/a_id/192848/~/specifications---motorola-edge-70-fusion',
  },
  'nothing-phone-3a': {
    configurations: [
      { ramGb: 8, storageGb: 128, colors: ['Black', 'White'] },
      { ramGb: 8, storageGb: 256 },
    ],
    colors: ['Black', 'White', 'Blue'],
    colorImages: {
      Black: 'https://cdn.shopify.com/s/files/1/0586/3270/0077/files/Arc1352x1352-Black-Glyphon_4677e90c-2628-407c-b286-e6b96238dedf.png?v=1740649954',
      White: 'https://cdn.shopify.com/s/files/1/0586/3270/0077/files/0000s_0004_Phone-3a-white.png?v=1753757344',
    },
    sourceUrl: 'https://in.nothing.tech/products/phone-3a',
  },
}

export function getPhoneColorOptions(options, configuration) {
  const colors = configuration?.colors || options?.colors || []
  return colors.filter(color => Boolean(options?.colorImages?.[color]))
}
