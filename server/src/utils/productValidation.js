export function validateProductInput(input) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { product: null, errors: ["A product object is required"] };
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const category = typeof input.category === "string" ? input.category.trim().toLowerCase() : "";
  const image = typeof input.image === "string" ? input.image.trim() : "";

  if (!name || name.length > 120) {
    errors.push("Name is required and must be 120 characters or fewer");
  }
  if (description.length > 2000) {
    errors.push("Description must be 2000 characters or fewer");
  }
  if (!category || category.length > 40) {
    errors.push("Category is required and must be 40 characters or fewer");
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    errors.push("Price must be a positive number");
  }
  if (!Number.isSafeInteger(input.stock) || input.stock < 0 || input.stock > 1_000_000) {
    errors.push("Stock must be a whole number between 0 and 1,000,000");
  }
  if (!Number.isFinite(input.rating) || input.rating < 0 || input.rating > 5) {
    errors.push("Rating must be between 0 and 5");
  }

  let imageUrl;
  try {
    imageUrl = new URL(image);
  } catch {
    errors.push("Image must be a valid http or https URL");
  }
  if (imageUrl && !["http:", "https:"].includes(imageUrl.protocol)) {
    errors.push("Image must be a valid http or https URL");
  }

  if (errors.length > 0) {
    return { product: null, errors };
  }

  return {
    product: {
      name,
      description,
      category,
      image,
      price: input.price,
      stock: input.stock,
      rating: input.rating,
    },
    errors: [],
  };
}
