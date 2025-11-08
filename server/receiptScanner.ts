import OpenAI from "openai";
import { z } from "zod";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const scannedItemSchema = z.object({
  name: z.string(),
  quantity: z.string(),
  unit: z.string(),
  category: z.enum(["Produce", "Dairy", "Meat", "Bakery", "Frozen", "Pantry", "Beverages", "Other"]),
});

export const scannedItemsSchema = z.array(scannedItemSchema);

export type ScannedItem = z.infer<typeof scannedItemSchema>;

export async function scanReceipt(imageBuffer: Buffer, mimeType: string): Promise<ScannedItem[]> {
  try {
    const base64Image = imageBuffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are a grocery receipt scanner. Extract all food items from this receipt image.
              
For each item, provide:
- name: the item name (e.g., "Organic Spinach", "Greek Yogurt")
- quantity: the quantity as a string (e.g., "1", "2.5", "500")
- unit: the unit of measurement (e.g., "lb", "oz", "kg", "g", "count", "bunch")
- category: one of these categories: "Produce", "Dairy", "Meat", "Bakery", "Frozen", "Pantry", "Beverages", "Other"

Return a JSON object with an "items" array containing these objects.

Example output:
{
  "items": [
    {"name": "Organic Spinach", "quantity": "1", "unit": "bunch", "category": "Produce"},
    {"name": "Greek Yogurt", "quantity": "2", "unit": "count", "category": "Dairy"}
  ]
}`,
            },
            {
              type: "image_url",
              image_url: {
                url: dataUrl,
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    // Parse and validate the JSON response
    const parsed = JSON.parse(content);
    const validation = scannedItemsSchema.safeParse(parsed.items);
    
    if (!validation.success) {
      console.error("Invalid response format from OpenAI:", validation.error);
      throw new Error("Invalid response format from AI");
    }

    return validation.data;
  } catch (error) {
    console.error("Error scanning receipt:", error);
    if (error instanceof SyntaxError) {
      throw new Error("Failed to parse AI response");
    }
    throw error;
  }
}
