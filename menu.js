"use strict";

const dishPhoto = photoId => {
  const extension = [3928854, 7508167, 30328049].includes(photoId)
    ? "png"
    : "jpg";
  return `images/dishes/${photoId}.${extension}`;
};

const KARA_CATEGORIES = [
  { id: "seafood", name: "Sea Foods", image: dishPhoto(15954348), description: "Fish, prawns, crabs and more" },
  { id: "biryanies", name: "Biryanies", image: dishPhoto(9738983), description: "Basmati rice, layered with flavour" },
  { id: "chicken", name: "Chicken", image: dishPhoto(37295815), description: "Curries and tandoori favourites" },
  { id: "chicken-starters", name: "Chicken Starters", image: dishPhoto(6522616), description: "Crispy, grilled and full of spice" },
  { id: "veg-starters", name: "Veg Starters", image: dishPhoto(28674543), description: "Crisp, savoury vegetarian plates" },
  { id: "drinks", name: "Drinks", image: dishPhoto(27551844), description: "A cool, refreshing finish" },
  { id: "fried-rice", name: "Fried Rice", image: dishPhoto(34683317), description: "Wok-tossed rice favourites" },
  { id: "north-indian", name: "North Indian", image: dishPhoto(11115801), description: "Paneer, dals and comforting curries" },
  { id: "noodles-gobi", name: "Noodles & Gobi", image: dishPhoto(12188535), description: "Indo-Chinese noodles and gobi" },
  { id: "egg", name: "Egg", image: dishPhoto(40247278), description: "Omelettes, masala and egg curries" }
];

const KARA_DISHES = [
  // Sea foods
  { id: "fish-fry", category: "seafood", name: "Fish Fry", price: 220, image: dishPhoto(15954348), description: "Fish coated in a house spice blend and fried until crisp at the edges." },
  { id: "apollo-fish", category: "seafood", name: "Apollo Fish", price: 260, image: dishPhoto(37642157), description: "Tender fish pieces tossed with chilli, curry leaves and a tangy finish." },
  { id: "prawn-fry", category: "seafood", name: "Prawn Fry", price: 280, image: dishPhoto(18752152), imagePosition: "center 75%", description: "Juicy prawns pan-fried with aromatic spices and fresh herbs." },
  { id: "chilli-prawns", category: "seafood", name: "Chilli Prawns", price: 290, image: dishPhoto(6426095), description: "Prawns tossed in a savoury chilli sauce with peppers." },
  { id: "crab-masala", category: "seafood", name: "Crab Masala", price: 320, image: dishPhoto(35267288), description: "Crab simmered in a bold, slow-cooked coastal masala." },

  // Biryanies and rice dishes listed under Biryani in the supplied menu
  { id: "hyderabadi-biryani", category: "biryanies", name: "Hyderabadi Biryani", price: 120, image: dishPhoto(9738983), description: "Aromatic basmati rice cooked in the traditional Hyderabadi style." },
  { id: "chicken-dum-biryani", category: "biryanies", name: "Chicken Dum Biryani", price: 110, image: dishPhoto(4224304), description: "Spiced chicken and basmati rice slow-cooked together on dum." },
  { id: "egg-biryani", category: "biryanies", name: "Egg Biryani", price: 80, image: dishPhoto(35071825), description: "Fragrant biryani rice served with seasoned eggs." },
  { id: "veg-biryani", category: "biryanies", name: "Veg Biryani", price: 80, image: dishPhoto(12669168), description: "Basmati rice layered with vegetables and warming spices." },
  { id: "mutton-biryani", category: "biryanies", name: "Mutton Biryani", price: 280, image: dishPhoto(9609856), description: "Aromatic rice cooked with tender, spice-marinated mutton." },
  { id: "mushroom-biryani", category: "biryanies", name: "Mushroom Biryani", price: 190, image: dishPhoto(32083366), description: "A flavourful vegetarian biryani with mushrooms and herbs." },
  { id: "biryani-rice", category: "biryanies", name: "Biryani Rice", price: 60, image: dishPhoto(35539325), description: "Fragrant, seasoned basmati rice served on its own." },
  { id: "ghee-rice", category: "biryanies", name: "Ghee Rice", price: 60, image: dishPhoto(37180955), description: "Soft rice cooked with ghee and gentle whole spices." },
  { id: "jeera-rice", category: "biryanies", name: "Jeera Rice", price: 50, image: dishPhoto(6544376), description: "Fluffy rice tempered with toasted cumin seeds." },
  { id: "white-rice-meals", category: "biryanies", name: "White Rice Meals", price: 60, image: dishPhoto(36346840), description: "A homestyle meal served with steamed white rice." },
  { id: "boiled-rice-meals", category: "biryanies", name: "Boiled Rice Meals", price: 60, image: dishPhoto(39983836), description: "A simple, comforting meal with freshly boiled rice." },

  // Chicken curries and tandoori
  { id: "tandoori-chicken-full", category: "chicken", name: "Tandoori Chicken (Full)", price: 280, image: dishPhoto(36895285), description: "A whole chicken marinated with tandoori spices and roasted until smoky." },
  { id: "butter-chicken", category: "chicken", name: "Butter Chicken", price: 90, image: dishPhoto(37295815), description: "Chicken simmered in a rich, creamy tomato and butter gravy." },
  { id: "chicken-masala", category: "chicken", name: "Chicken Masala", price: 100, image: dishPhoto(29684985), description: "Chicken cooked in a thick onion, tomato and spice masala." },
  { id: "chicken-hyderabadi", category: "chicken", name: "Chicken Hyderabadi", price: 130, image: dishPhoto(10692534), description: "A rich Hyderabadi-style chicken curry with warming spices." },
  { id: "chicken-pepper-curry", category: "chicken", name: "Chicken Pepper Curry", price: 85, image: dishPhoto(19141541), description: "Chicken curry with cracked pepper and a savoury, spicy gravy." },
  { id: "chicken-keema", category: "chicken", name: "Chicken Keema", price: 130, image: dishPhoto(36660076), description: "Minced chicken cooked with onion, tomato and fragrant spices." },
  { id: "chicken-edakk", category: "chicken", name: "Chicken Edakk", price: 280, image: dishPhoto(7508167), description: "A regional chicken speciality simmered with a layered spice blend." },
  { id: "chicken-kanoor-masala", category: "chicken", name: "Chicken Kanoor Masala", price: 380, image: dishPhoto(28635476), description: "Chicken in a rich regional masala with roasted spices." },
  { id: "chicken-thalashary", category: "chicken", name: "Chicken Thalashary", price: 380, image: dishPhoto(10172749), description: "A coastal-style chicken curry with a fragrant, slow-cooked gravy." },
  { id: "chicken-kadambur", category: "chicken", name: "Chicken Kadambur", price: 380, image: dishPhoto(20446394), description: "A house regional chicken dish finished with aromatic spices." },

  // Chicken starters separated from the main chicken dishes
  { id: "chicken-tikka", category: "chicken-starters", name: "Chicken Tikka", price: 180, image: dishPhoto(6522616), description: "Yoghurt-marinated chicken grilled with a smoky spice crust." },
  { id: "chicken-65", category: "chicken-starters", name: "Chicken 65", price: 90, image: dishPhoto(9872916), description: "Crispy chicken bites tossed with chilli, curry leaves and spices." },
  { id: "chicken-65-fry", category: "chicken-starters", name: "Chicken 65 Fry", price: 90, image: dishPhoto(39853099), description: "A crisp, fiery chicken fry finished with curry leaves." },
  { id: "chicken-chilly", category: "chicken-starters", name: "Chicken Chilly", price: 90, image: dishPhoto(28674534), description: "Chicken pieces tossed with green chilli, peppers and savoury sauce." },
  { id: "ginger-chicken", category: "chicken-starters", name: "Ginger Chicken", price: 90, image: dishPhoto(35071815), description: "Crispy chicken tossed with ginger, garlic and house seasoning." },
  { id: "garlic-chicken", category: "chicken-starters", name: "Garlic Chicken", price: 80, image: dishPhoto(36989868), description: "Chicken bites stir-fried with garlic and a savoury sauce." },
  { id: "chicken-manchurian", category: "chicken-starters", name: "Chicken Manchurian", price: 80, image: dishPhoto(5339079), description: "Chicken bites coated in an Indo-Chinese Manchurian sauce." },
  { id: "lemon-chicken", category: "chicken-starters", name: "Lemon Chicken", price: 80, image: dishPhoto(29173114), description: "Crisp chicken with a bright lemony finish and mild spice." },
  { id: "chicken-pepper-fry", category: "chicken-starters", name: "Chicken Pepper Fry", price: 80, image: dishPhoto(31249644), description: "Chicken tossed with freshly cracked pepper and aromatic spices." },
  { id: "chicken-fry", category: "chicken-starters", name: "Chicken Fry", price: 90, image: dishPhoto(30328049), description: "Golden-fried chicken seasoned with the KARA spice blend." },
  { id: "chicken-kabab", category: "chicken-starters", name: "Chicken Kabab", price: 70, image: dishPhoto(37058644), description: "Juicy chicken kebabs grilled over high heat for a smoky finish." },
  { id: "kalmi-kabab", category: "chicken-starters", name: "Kalmi Kabab (1 Pc)", price: 60, image: dishPhoto(15060447), description: "One tender leg piece marinated in yoghurt and tandoori spices." },
  { id: "chicken-padees", category: "chicken-starters", name: "Chicken Padees", price: 70, image: dishPhoto(19993435), description: "A savoury chicken snack with a crisp outside and spiced filling." },

  // Vegetarian starters
  { id: "veg-manchurian", category: "veg-starters", name: "Veg Manchurian", price: 140, image: dishPhoto(34912738), description: "Vegetable dumplings tossed in a tangy Indo-Chinese sauce." },
  { id: "gobi-manchurian", category: "veg-starters", name: "Gobi Manchurian", price: 50, image: dishPhoto(28674543), description: "Crispy cauliflower florets coated in a savoury Manchurian sauce." },
  { id: "mushroom-65", category: "veg-starters", name: "Mushroom 65", price: 160, image: dishPhoto(10808021), description: "Mushroom pieces fried with a crisp, spiced coating." },
  { id: "paneer-tikka", category: "veg-starters", name: "Paneer Tikka", price: 180, image: dishPhoto(3928854), description: "Paneer marinated with yoghurt and spices, then grilled until smoky." },

  // Drinks (not listed in the supplied printed menu)
  { id: "lime-soda", category: "drinks", name: "Fresh Lime Soda", price: 60, image: dishPhoto(27551844), description: "Fresh lime, chilled soda and a choice of sweet or salted." },
  { id: "sweet-lassi", category: "drinks", name: "Sweet Lassi", price: 80, image: dishPhoto(18071816), description: "A cool, creamy yoghurt drink lightly sweetened." },
  { id: "cold-coffee", category: "drinks", name: "Cold Coffee", price: 100, image: dishPhoto(31823001), description: "Chilled coffee blended smooth and served over ice." },

  // Fried rice
  { id: "chicken-fried-rice", category: "fried-rice", name: "Chicken Fried Rice", price: 80, image: dishPhoto(34668500), description: "Wok-tossed rice with chicken, vegetables and savoury seasoning." },
  { id: "egg-fried-rice", category: "fried-rice", name: "Egg Fried Rice", price: 60, image: dishPhoto(28503595), description: "Rice stir-fried with egg, vegetables and light soy seasoning." },
  { id: "veg-fried-rice", category: "fried-rice", name: "Veg Fried Rice", price: 50, image: dishPhoto(10695966), description: "Wok-tossed rice with crisp vegetables and house seasoning." },
  { id: "gobi-fried-rice", category: "fried-rice", name: "Gobi Fried Rice", price: 70, image: dishPhoto(37171028), description: "Fried rice tossed with cauliflower and aromatic spices." },
  { id: "paneer-fried-rice", category: "fried-rice", name: "Paneer Fried Rice", price: 80, image: dishPhoto(31783383), description: "Rice tossed with paneer cubes, vegetables and seasoning." },
  { id: "mushroom-fried-rice", category: "fried-rice", name: "Mushroom Fried Rice", price: 80, image: dishPhoto(8992927), description: "Wok-fried rice with mushrooms and a savoury finish." },

  // North Indian
  { id: "paneer-butter-masala", category: "north-indian", name: "Paneer Butter Masala", price: 80, image: dishPhoto(11115801), description: "Paneer simmered in a smooth tomato, butter and cream gravy." },
  { id: "shahi-paneer", category: "north-indian", name: "Shahi Paneer", price: 80, image: dishPhoto(29685056), description: "Paneer in a rich, mildly spiced North Indian gravy." },
  { id: "kadai-paneer", category: "north-indian", name: "Kadai Paneer", price: 80, image: dishPhoto(4198171), description: "Paneer cooked with peppers, tomato and freshly ground kadai spices." },
  { id: "paneer-bhurji", category: "north-indian", name: "Paneer Bhurji", price: 80, image: dishPhoto(35041649), description: "Crumbled paneer sautéed with onion, tomato and masala." },
  { id: "palak-paneer", category: "north-indian", name: "Palak Paneer", price: 80, image: dishPhoto(29148133), description: "Paneer cubes served in a smooth spinach gravy." },
  { id: "matar-paneer", category: "north-indian", name: "Matar Paneer", price: 80, image: dishPhoto(7925819), description: "Paneer and green peas cooked in a warmly spiced tomato gravy." },
  { id: "paneer-chilli", category: "north-indian", name: "Paneer Chilly", price: 80, image: dishPhoto(2802527), description: "Paneer tossed with peppers, chilli and a savoury Indo-Chinese sauce." },
  { id: "paneer-manchurian", category: "north-indian", name: "Paneer Manchurian", price: 80, image: dishPhoto(984534), description: "Paneer tossed in a tangy Manchurian sauce with peppers." },
  { id: "dal-fry-tadka", category: "north-indian", name: "Dal Fry Tadka", price: 50, image: dishPhoto(17200447), description: "Comforting lentils finished with a fragrant cumin and garlic tadka." },
  { id: "tomato-fry", category: "north-indian", name: "Tomato Fry", price: 50, image: dishPhoto(5410418), description: "Tomatoes cooked down with onion, chilli and house spices." },
  { id: "green-peas-masala", category: "north-indian", name: "Green Peas Masala", price: 50, image: dishPhoto(36854500), description: "Green peas simmered in a light onion and tomato masala." },
  { id: "channa-masala", category: "north-indian", name: "Channa Masala", price: 50, image: dishPhoto(8148149), description: "Chickpeas cooked with tomato, onion and North Indian spices." },
  { id: "rajma-masala", category: "north-indian", name: "Rajma Masala", price: 50, image: dishPhoto(12181619), description: "Red kidney beans in a comforting, slow-cooked masala gravy." },
  { id: "bhindi-masala", category: "north-indian", name: "Bhindi Masala", price: 60, image: dishPhoto(11905679), description: "Okra sautéed with onion, tomato and warming spices." },
  { id: "bhindi-fry", category: "north-indian", name: "Bhindi Fry", price: 50, image: dishPhoto(13612713), description: "Crisp-fried okra with a light coating of Indian spices." },
  { id: "capsicum-masala", category: "north-indian", name: "Capsicum Masala", price: 80, image: dishPhoto(29177191), description: "Capsicum cooked in a rich onion and tomato masala." },
  { id: "mushroom-masala", category: "north-indian", name: "Mushroom Masala", price: 90, image: dishPhoto(35041663), description: "Mushrooms simmered in a spiced, creamy North Indian gravy." },
  { id: "mushroom-fry", category: "north-indian", name: "Mushroom Fry", price: 90, image: dishPhoto(41041600), description: "Mushrooms tossed with onion, pepper and a dry spice mix." },
  { id: "mix-sabji", category: "north-indian", name: "Mix Sabji", price: 60, image: dishPhoto(18548422), description: "Seasonal vegetables cooked together with a homestyle masala." },
  { id: "aloo-gobi-sabji", category: "north-indian", name: "Aloo Gobi Sabji", price: 60, image: dishPhoto(36343375), description: "Potato and cauliflower gently cooked with turmeric and spices." },

  // Noodles and Gobi
  { id: "chicken-noodles", category: "noodles-gobi", name: "Chicken Noodles", price: 90, image: dishPhoto(12188535), description: "Noodles stir-fried with chicken, vegetables and savoury sauce." },
  { id: "egg-noodles", category: "noodles-gobi", name: "Egg Noodles", price: 60, image: dishPhoto(38778417), description: "Wok-tossed noodles with egg and fresh vegetables." },
  { id: "veg-noodles", category: "noodles-gobi", name: "Veg Noodles", price: 50, image: dishPhoto(4223948), description: "Noodles tossed with crisp vegetables and light seasoning." },
  { id: "paneer-noodles", category: "noodles-gobi", name: "Paneer Noodles", price: 80, image: dishPhoto(31393431), description: "Noodles with paneer cubes, vegetables and house sauce." },
  { id: "gobi-noodles", category: "noodles-gobi", name: "Gobi Noodles", price: 70, image: dishPhoto(39007274), description: "Wok-fried noodles with cauliflower and aromatic spices." },
  { id: "gobi-manchurian-noodles", category: "noodles-gobi", name: "Gobi Manchurian", price: 50, image: dishPhoto(28674543), description: "Crispy cauliflower tossed in a tangy Manchurian glaze." },
  { id: "gobi-chilly", category: "noodles-gobi", name: "Gobi Chilly", price: 60, image: dishPhoto(6631953), description: "Cauliflower florets tossed with chilli, peppers and savoury sauce." },
  { id: "egg-gobi-manchurian", category: "noodles-gobi", name: "Egg Gobi Manchurian", price: 80, image: dishPhoto(35071824), description: "A house Indo-Chinese combination of egg and cauliflower." },

  // Egg
  { id: "egg-omelette", category: "egg", name: "Omelet", price: 30, image: dishPhoto(25402351), description: "A freshly cooked omelette seasoned with salt and pepper." },
  { id: "egg-burji", category: "egg", name: "Egg Burji", price: 60, image: dishPhoto(7696496), description: "Soft scrambled eggs cooked with onion, tomato and masala." },
  { id: "egg-chilly", category: "egg", name: "Egg Chilly", price: 70, image: dishPhoto(36227428), description: "Egg tossed with chilli, peppers and an Indo-Chinese sauce." },
  { id: "egg-masala", category: "egg", name: "Egg Masala", price: 50, image: dishPhoto(40247278), description: "Boiled eggs served in a gently spiced tomato gravy." },
  { id: "egg-rost", category: "egg", name: "Egg Rost", price: 70, image: dishPhoto(35071817), description: "Eggs roasted with onion, tomato and house spices." },
  { id: "boiled-egg", category: "egg", name: "Boiled Egg (2 Pcs)", price: 25, image: dishPhoto(4110225), description: "Two boiled eggs, served simply with a little seasoning." },
  { id: "egg-bulsi", category: "egg", name: "Egg Bulsi (2 Pcs)", price: 30, image: dishPhoto(9928538), description: "Two eggs prepared in the KARA house style." }
];

window.KARA_CATEGORIES = KARA_CATEGORIES;
window.KARA_DISHES = KARA_DISHES;
