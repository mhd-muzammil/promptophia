import { NextResponse } from "next/server";
import Prompt from "@/src/models/prompt";
import { connectToDB } from "@/src/utils/database";

// GET → fetch all prompts (for homepage Feed)
export async function GET() {
  try {
    await connectToDB();
    const prompts = await Prompt.find({}).populate("creator").lean();

    return NextResponse.json(prompts, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch prompts" },
      { status: 500 }
    );
  }
}

// POST → create a new prompt
export async function POST(request) {
  try {
    const { userId, prompt, tag } = await request.json();

    await connectToDB();
    const newPrompt = new Prompt({
      creator: userId,
      prompt,
      tag,
    });

    await newPrompt.save();

    return NextResponse.json(newPrompt, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create a new prompt" },
      { status: 500 }
    );
  }
}
