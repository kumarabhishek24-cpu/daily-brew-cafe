const menu = {
Coffee:['Espresso|Rich single shot|140','Cappuccino|Espresso with deep foam|220','Flat White|Double shot, velvet milk|240','Cafe Mocha|Coffee and dark cocoa|270'],
'Iced Coffee':['Iced Americano|Crisp and clean|200','Iced Latte|Chilled milk over espresso|250','Vietnamese Iced Coffee|With condensed milk|270','Cold Brew|Steeped for 18 hours|240'],
Tea:['Masala Chai|House spice blend|140','Darjeeling First Flush|Light and floral|220','Kashmiri Kahwa|Saffron and almond|230'],
Refreshers:['Lemon Mint Cooler|Fresh lime and mint|180','Watermelon Basil|Pressed to order|210','Peach Iced Tea|Black tea and peach|200'],
Breakfast:['Akuri on Toast|Parsi-style spiced eggs|290','Granola Bowl|Curd, fruit, honey|320','Banana Pancakes|With jaggery syrup|330','Poha Bowl|Peanuts, lemon, coriander|180'],
Sandwiches:['Bombay Grilled|Potato, beetroot, chutney|260','Pesto Paneer|On toasted focaccia|340','Chicken Tikka Melt|Smoked cheese|380'],
Desserts:['Tiramisu|Coffee-soaked sponge|340','Sea Salt Brownie|Dark and fudgy|240','Basque Cheesecake|Caramelised top|360']
};
const specials = ['Daily Brew Latte|Signature|260','Salted Caramel Cold Brew|Signature|290','Sunday Breakfast Board|Signature|480','Sweet Counter Box|Signature|420'];
if (typeof module !== 'undefined') module.exports = [...Object.values(menu).flat(), ...specials];
