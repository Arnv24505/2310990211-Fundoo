import { connectDB } from "@/DBConfig/dbConfig"
import { getdatafromtoken } from "@/helpers/getdatafromtoken"
import logger from "@/helpers/logger"
import Note from "@/models/noteModel"
import User from "@/models/userModel"
import { NextRequest, NextResponse } from "next/server"

type Context = {
  params:Promise<{
    id:string
  }>
}

async function findNote(
  id:string,
  userId: string
) {
  return Note.findOne({
    _id: id,
    $or: [
      {
        userId,
      },
      {
        collaborators: userId
      },
    ],
  })
}

export async function GET(request:NextRequest, context: Context) {
  try {
    await connectDB()

    const userId = getdatafromtoken(request);
    const {id} = await context.params
    const note = await findNote(
      id,
      userId
    )
    if(!note){
      logger.warn(
        "Note not found",
        {
          noteId: id,
          userId,
        }
      )
      return NextResponse.json(
        {
          error: "Note not found",
        },
        {
          status: 404,
        }
      )
    }
    
    return NextResponse.json({
      data: note,
    })

  } catch (error) {
    logger.error(
      "Get note failed",
      error
    )

    return NextResponse.json(
      {
        error:"Authentication required"
      },
      {
        status: 401
      }
    )
  }
}

export async function PUT(request:NextRequest, context: Context) {
  try {
    await connectDB()

    const userId = getdatafromtoken(request);
    const {id} = await context.params
    const note = await Note.findOne({
      _id: id,
      userId
    })
    
    
    if(!note){
      return NextResponse.json(
        {
          error: "Note not found",
        },
        {
          status: 404,
        }
      )
    }

    const body = await request.json()

    if(body.title!==undefined){
      note.title=body.title
    }

    if(body.content!==undefined){
      note.content=body.content
    }

    if(body.labels!==undefined){
      note.labels=body.labels
    }
    
    await note.save()

    logger.info(
      "Note updated successfully",
      {
        noteId: id,
        userId,
      }
    );


    return NextResponse.json(
      {
        message: "Note updated successfully",
        data: note,
      }
    )
  } catch (error) {
    logger.error(
      "Update note failed",
      error
    )

    return NextResponse.json(
      {
        error:"Invalid request"
      },
      {
        status: 400
      }
    )
  }
}

export async function PATCH(request:NextRequest, context: Context) {
  try {
    await connectDB()

    const userId = getdatafromtoken(request);
    const {id} = await context.params
    const note = await Note.findOne({
      _id: id,
      userId
    })
    
    
    if(!note){
      return NextResponse.json(
        {
          error: "Note not found",
        },
        {
          status: 404,
        }
      )
    }

    const {
      action,
      collaboratorEmail
    } = await request.json()

    if (action === "archive") {
      note.isArchived = true;
    } else if (
      action === "unarchive"
    ) {
      note.isArchived = false;
    } else if (
      action === "trash"
    ) {
      note.isTrashed = true;
    } else if (
      action === "restore"
    ) {
      note.isTrashed = false;
    } else if (
      action ===
      "add-collaborator"
    ) {
      if (!collaboratorEmail) {
        return NextResponse.json(
          {
            error:
              "Collaborator email is required",
          },
          {
            status: 400,
          }
        );
      }

      const collaborator =
        await User.findOne({
          email:
            collaboratorEmail.toLowerCase(),
        });

      if (!collaborator) {
        return NextResponse.json(
          {
            error:
              "Collaborator not found",
          },
          {
            status: 404,
          }
        );
      }

      const alreadyAdded =
        note.collaborators.some(
          (id:any) =>
            id.toString() ===
            collaborator._id.toString()
        );

      if (!alreadyAdded) {
        note.collaborators.push(
          collaborator._id
        );
      }
    } else {
      return NextResponse.json(
        {
          error:
            "Invalid action",
        },
        {
          status: 400,
        }
      );
    }
    
    await note.save()

    logger.info(
      "Note action completed",
      {
        noteId: id,
        userId,
        action,
      }
    );


    return NextResponse.json(
      {
        message: "Note updated successfully",
        data: note,
      }
    )
  } catch (error) {
    logger.error(
      "Note action failed",
      error
    )

    return NextResponse.json(
      {
        error:"Invalid request"
      },
      {
        status: 400
      }
    )
  }
}

export async function DELETE(request:NextRequest, context: Context) {
  try {
    await connectDB()

    const userId = getdatafromtoken(request);
    const {id} = await context.params
    const note = await Note.findOneAndDelete({
      _id: id,
      userId
    })
    
    if(!note){
      return NextResponse.json(
        {
          error: "Note not found",
        },
        {
          status: 404,
        }
      )
    }

    logger.info(
      "Note deleted completed",
      {
        noteId: id,
        userId,
      }
    );


    return NextResponse.json(
      {
        message: "Note deleted successfully",
      }
    )
  } catch (error) {
    logger.error(
      "Delete note failed",
      error
    )

    return NextResponse.json(
      {
        error:"Invalid request"
      },
      {
        status: 400
      }
    )
  }
}