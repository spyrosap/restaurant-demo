export function filterDishes(dishes, category) {
  if (category === "All") return dishes;
  return dishes.filter((dish) => dish.category === category);
}
