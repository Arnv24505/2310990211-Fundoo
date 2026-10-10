import { connectDB } from "@/DBConfig/dbConfig";
import { getdatafromtoken } from "@/helpers/getdatafromtoken";
import logger from "@/helpers/logger";
import Note from "@/models/noteModel";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  let userId: string;

  try {
    userId = getdatafromtoken(request);
  } catch (error) {
    logger.warn("Create note failed: authentication failed", error);

    return NextResponse.json(
      {
        error: "Authentication required",
      },
      {
        status: 401,
      }
    );
  }

  try {
    await connectDB();

    let body: {
      title?: string;
      content?: string;
      labels?: string[];
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must contain valid JSON" },
        { status: 400 }
      );
    }

    const {
      title,
      content,
      labels = [],
    } = body;

    if (!title || !content) {
      logger.warn(
        "Create note failed: required field missing",
        {
          userId,
        }
      );

      return NextResponse.json(
        {
          error: "Title and content are required",
        },
        {
          status: 400,
        }
      );
    }

    const note = await Note.create({
      title,
      content,
      userId,
      labels,
    });

    logger.info(
      "Note created successfully",
      {
        noteId: note._id.toString(),
        userId,
      }
    );

    return NextResponse.json(
      {
        message: "Note created successfully",
        data: note,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    logger.error(
      "Create note failed",
      error
    );

    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json(
        {
          error: "Invalid note data",
        },
        {
          status: 400,
        }
      );
    }

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}

export async function GET(request: NextRequest) {
  let userId: string;

  try {
    userId = getdatafromtoken(request);
  } catch (error) {
    logger.warn("Get notes failed: authentication failed", error);

    return NextResponse.json(
      {
        error: "Authentication required",
      },
      {
        status: 401,
      }
    );
  }

  try {
    await connectDB();

    const search = request.nextUrl.searchParams.get("search");

    const query: any = {
      $or: [
        {
          userId,
        },
        {
          collaborators: userId,
        },
      ],
    };

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      query.$and = [
        {
          $or: [
            {
              title: {
                $regex: escapedSearch,
                $options: "i",
              },
            },
            {
              content: {
                $regex: escapedSearch,
                $options: "i",
              },
            },
          ],
        },
      ];
    }

    const notes = await Note.find(query).sort({
      createdAt: -1,
    });

    logger.debug(
      "Notes retrieved",
      {
        userId,
        count: notes.length,
      }
    );

    return NextResponse.json({
      data: notes,
    });
  } catch (error) {
    logger.error(
      "Get notes failed",
      error
    );

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}