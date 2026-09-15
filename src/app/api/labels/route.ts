import {
  NextRequest,
  NextResponse,
} from "next/server";

import { connectDB } from "@/DBConfig/dbConfig";
import Label from "@/models/labelModel";
import { getdatafromtoken } from "@/helpers/getdatafromtoken";
import logger from "@/helpers/logger";

export async function POST(
  request: NextRequest
) {
  try {
    await connectDB();

    const userId =
      getdatafromtoken(request);

    const { name } =
      await request.json();

    if (!name) {
      return NextResponse.json(
        {
          error:
            "Label name is required",
        },
        {
          status: 400,
        }
      );
    }

    const label =
      await Label.create({
        name,
        userId,
      });

    logger.info(
      "Label created successfully",
      {
        labelId:
          label._id.toString(),
        userId,
      }
    );

    return NextResponse.json(
      {
        message:
          "Label created successfully",
        data: label,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    logger.error(
      "Create label failed",
      error
    );

    return NextResponse.json(
      {
        error:
          "Invalid request",
      },
      {
        status: 400,
      }
    );
  }
}

export async function GET(
  request: NextRequest
) {
  try {
    await connectDB();

    const userId =
      getdatafromtoken(request);

    const labels =
      await Label.find({
        userId,
      }).sort({
        name: 1,
      });

    logger.debug(
      "Labels retrieved",
      {
        userId,
        count: labels.length,
      }
    );

    return NextResponse.json({
      data: labels,
    });
  } catch (error) {
    logger.error(
      "Get labels failed",
      error
    );

    return NextResponse.json(
      {
        error:
          "Authentication required",
      },
      {
        status: 401,
      }
    );
  }
}