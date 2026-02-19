import { revalidatePath, unstable_cache } from "next/cache";

const getProducts = unstable_cache(
  async () => {
    const res = await fetch("https://api.escuelajs.co/api/v1/products", {
      cache: "no-store",
    });
    return res.json();
  },
  ["products-list"],
  { tags: ["products"] },
);

export default async function Page() {
  const products = await getProducts();

  async function addProduct(formData: FormData) {
    "use server";

    const title = formData.get("title") as string;

    const response = await fetch("https://api.escuelajs.co/api/v1/products/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title,
        price: Math.floor(Math.random() * 100) + 1,
        description: "New product description",
        categoryId: 1,
        images: ["https://picsum.photos/640/480"],
      }),
    });

    if (response.ok) {
      await new Promise((resolve) => setTimeout(resolve, 500));

      revalidatePath("products");
      console.log("Кеш сброшен для тега 'products'");
    }
  }

  return (
    <main style={{ padding: "20px" }}>
      <h1>Список (Кеш обновлен: {new Date().toLocaleTimeString()})</h1>

      <form action={addProduct} style={{ marginBottom: "20px" }}>
        <input
          name="title"
          placeholder="Название..."
          required
          style={{ border: "1px solid #000" }}
        />
        <button type="submit">Создать продукт</button>
      </form>

      <div style={{ display: "grid", gap: "10px" }}>
        {products?.map((p: any) => (
          <div key={p.id} style={{ border: "1px solid #ccc", padding: "10px" }}>
            {p.title} (ID: {p.id})
          </div>
        ))}
      </div>
    </main>
  );
}
