import fs from "fs";
import path from "path";
const ROOT = "C:/Users/RobotComp.ru/Receptions/sladkaya-lavka";
const w = (rel, c) => {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, c);
  console.log("wrote", rel, Buffer.byteLength(c));
};

w("src/components/admin/product-form.tsx", `"use client";

import type { Product } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createProduct, updateProduct } from "@/actions/admin";

type ProductFormProps = {
  product?: Product;
};

export function ProductForm({ product }: ProductFormProps) {
  const action = product
    ? updateProduct.bind(null, product.id)
    : createProduct;

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="name">Название</Label>
          <Input id="name" name="name" required defaultValue={product?.name} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            placeholder="авто из названия"
            defaultValue={product?.slug}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stock">Остаток</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            min={0}
            required
            defaultValue={product?.stock ?? 100}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">Цена (₽)</Label>
          <Input
            id="price"
            name="price"
            type="number"
            min={0}
            required
            defaultValue={product?.price}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="oldPrice">Старая цена (₽)</Label>
          <Input
            id="oldPrice"
            name="oldPrice"
            type="number"
            min={0}
            defaultValue={product?.oldPrice ?? ""}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="shortDescription">Краткое описание</Label>
          <Input
            id="shortDescription"
            name="shortDescription"
            required
            defaultValue={product?.shortDescription}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Описание</Label>
          <Textarea
            id="description"
            name="description"
            required
            defaultValue={product?.description}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="composition">Состав (через запятую или с новой строки)</Label>
          <Textarea
            id="composition"
            name="composition"
            defaultValue={product?.composition.join("\\n")}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="images">Изображения (URL через запятую)</Label>
          <Textarea
            id="images"
            name="images"
            defaultValue={product?.images.join("\\n")}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="tags">Теги (через запятую)</Label>
          <Input
            id="tags"
            name="tags"
            defaultValue={product?.tags.join(", ")}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        {(
          [
            ["isCorporate", "Корпоративный", product?.isCorporate],
            ["isKids", "Детский", product?.isKids],
            ["isPopular", "Популярный", product?.isPopular],
            ["isNew", "Новинка", product?.isNew],
            ["isHidden", "Скрыт", product?.isHidden],
          ] as const
        ).map(([name, label, checked]) => (
          <label key={name} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={name}
              value="true"
              defaultChecked={!!checked}
              className="size-4 rounded border-border"
            />
            {label}
          </label>
        ))}
      </div>

      <div className="flex gap-3">
        <Button type="submit">
          {product ? "Сохранить" : "Создать товар"}
        </Button>
      </div>
    </form>
  );
}
`);

console.log("part A ok");