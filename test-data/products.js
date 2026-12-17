export const products = {
  backpack: {
    id: '4',
    name: 'Sauce Labs Backpack',
    slug: 'sauce-labs-backpack',
    price: '$29.99',
    description: 'carry.allTheThings()',
  },
  bikeLight: {
    id: '0',
    name: 'Sauce Labs Bike Light',
    slug: 'sauce-labs-bike-light',
    price: '$9.99',
    description: 'A red light isn\'t the desired state',
  },
  boltTShirt: {
    id: '1',
    name: 'Sauce Labs Bolt T-Shirt',
    slug: 'sauce-labs-bolt-t-shirt',
    price: '$15.99',
    description: 'Get your testing superhero',
  },
  fleeceJacket: {
    id: '5',
    name: 'Sauce Labs Fleece Jacket',
    slug: 'sauce-labs-fleece-jacket',
    price: '$49.99',
    description: 'It\'s not every day that you come across',
  },
  onesie: {
    id: '2',
    name: 'Sauce Labs Onesie',
    slug: 'sauce-labs-onesie',
    price: '$7.99',
    description: 'Rib snap infant onesie',
  },
  redTShirt: {
    id: '3',
    name: 'Test.allTheThings() T-Shirt (Red)',
    slug: 'test.allthethings()-t-shirt-(red)',
    price: '$15.99',
    description: 'This classic Sauce Labs t-shirt',
  },
};

export const productCatalog = Object.values(products);

export const sortOptions = {
  nameAz: { value: 'az', label: 'Name (A to Z)' },
  nameZa: { value: 'za', label: 'Name (Z to A)' },
  priceLoHi: { value: 'lohi', label: 'Price (low to high)' },
  priceHiLo: { value: 'hilo', label: 'Price (high to low)' },
};

export const expectedProductNamesAz = [
  products.backpack.name,
  products.bikeLight.name,
  products.boltTShirt.name,
  products.fleeceJacket.name,
  products.onesie.name,
  products.redTShirt.name,
];

export const expectedProductNamesZa = [...expectedProductNamesAz].reverse();

export const expectedProductPricesLoHi = [
  products.onesie.price,
  products.bikeLight.price,
  products.boltTShirt.price,
  products.redTShirt.price,
  products.backpack.price,
  products.fleeceJacket.price,
];

export const expectedProductPricesHiLo = [...expectedProductPricesLoHi].reverse();

export const expectedProductCount = productCatalog.length;