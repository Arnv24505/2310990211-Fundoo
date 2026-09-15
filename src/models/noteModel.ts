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
        requires: true
    },

    isArchived:{
        type: Boolean,
        default: false
    },

    isTrashed:{
        type: Boolean,
        default: false
    },

    collaborators: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Label"
        },
    ],

    labels: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Label"
        },
    ],
},
{
    timestamps: true,
})

const Note = mongoose.models.Note || mongoose.model("Node", noteSchema);

export default Note