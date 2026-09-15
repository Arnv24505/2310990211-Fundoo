import { connectDB } from "@/DBConfig/dbConfig";
import { getdatafromtoken } from "@/helpers/getdatafromtoken";
import logger from "@/helpers/logger";
import Note from "@/models/noteModel";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request:NextRequest) {
  try {
    await connectDB()

    const userId = getdatafromtoken(request)

    const {
      title,
      content,
      labels =[]
    } = await request.json();

    if(!title || !content){
      logger.warn(
        "Create note failed: required field missing",
        {
          userId,
        }
      )

      return NextResponse.json(
        {
          error: "Title and content are required",
        },
        {
          status: 400,
        }
      )
    }

    const note = await Note.create({
      title,
      content,
      userId,
      labels,
    })

    logger.info(
      "Note created successfully",
      {
        noteId: note._id.toString(),
        userId,
      }
    )

    return NextResponse.json(
      {
        message: "Note created successfully",
        data: note,
      },
      {
        status: 201,
      }
    )
  } catch (error) {
    logger.error(
      "Create note failed",
      error
    )

    return NextResponse.json(
      {
        error:"Authentication required or invalid request",
      },
      {
        status: 401,
      }
    )
  }
}

export async function GET(request:NextRequest) {
  try {
    await connectDB()
    const userId = getdatafromtoken(request);

    const search = request.nextUrl.searchParams.get("search")

    const query:any = {
      $or: [
        {
          userId,
        },
        {
          collaborators: userId,
        },
      ],
    }

    if(search){
      query.$and = [
        {
          $or: [
            {
              title:{
                $regex: search,
                $options: "i",  
              },
            },
            {
              content:{
                $regex: search,
                $options: "i",
              },
            },
          ],
        },
      ]
    }

    const notes = await Note.find(query).sort({
      createdAt: -1,
    })

    logger.debug(
      "Notes retrieved",
      {
        userId,
        count: notes.length,
      }
    )

    return NextResponse.json({
      data: notes,
    })
  } catch (error) {
    logger.error(
      "Get notes failed",
      error
    )

    return NextResponse.json(
      {
        error: "Authentication required",
      },
      {
        status: 401
      }
    )
  }
}