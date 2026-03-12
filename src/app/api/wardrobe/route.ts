import { NextRequest, NextResponse } from "next/server";
import {
  getWardrobe,
  addWardrobeItem,
  updateWardrobeItem,
  deleteWardrobeItem,
} from "@/lib/notion";
import { triggerZapierWebhook, ZapierEvents } from "@/lib/zapier";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId required" },
        { status: 400 }
      );
    }

    const items = await getWardrobe(userId);
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("Wardrobe fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch wardrobe" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const item = await addWardrobeItem(body);

    await triggerZapierWebhook(ZapierEvents.WARDROBE_ITEM_ADDED, body.userId, {
      itemName: item.name,
      category: item.category,
    });

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error("Wardrobe add error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add item" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { id, ...data } = await request.json();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Item ID required" },
        { status: 400 }
      );
    }

    const item = await updateWardrobeItem(id, data);
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error("Wardrobe update error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update item" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Item ID required" },
        { status: 400 }
      );
    }

    await deleteWardrobeItem(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Wardrobe delete error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete item" },
      { status: 500 }
    );
  }
}
