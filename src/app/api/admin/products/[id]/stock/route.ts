import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { query } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const productId = Number(id);
  const body = (await req.json().catch(() => null)) as { amount?: unknown } | null;
  const amount = body?.amount;

  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "ID produk tidak valid." }, { status: 400 });
  }
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount <= 0) {
    return NextResponse.json({ error: "Jumlah stok harus bilangan bulat positif." }, { status: 400 });
  }

  try {
    const result = await query<{ stock: number }>(
      `UPDATE products
       SET stock = stock + $1
       WHERE id = $2
       RETURNING stock`,
      [amount, productId]
    );

    if (!result.rows.length) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      id: productId,
      stock: result.rows[0].stock,
    });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id]/stock error:", error);
    return NextResponse.json({ error: "Gagal menambah stok produk." }, { status: 500 });
  }
}
