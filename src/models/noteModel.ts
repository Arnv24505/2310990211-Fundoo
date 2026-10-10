import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
    title:{
        type: String,
        required: true,
        trim: true
    },

    content:{
        type: String,
        required: true
    },

    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },

    isArchived:{
        type: Boolean,
        default: false
    },

    isTrashed:{
        type: Boolean,
        default: false
    },

    labels: [
        {
            type: [String],
            ref: "Label"
        },
    ],

    collaborators: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
    ],

},
{
    timestamps: true,
})

const Note = mongoose.models.Note || mongoose.model("Note", noteSchema);

export default Note