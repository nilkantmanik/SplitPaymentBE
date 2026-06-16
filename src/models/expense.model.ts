import mongoose, { Schema, Document, ObjectId, Types } from "mongoose";

export interface IExpenseSplit {
  user: Types.ObjectId;
  amount: number;
  isPaid: boolean;
  paidAt: Date | null;
  paymentId: Types.ObjectId | null;
}

export interface IExpense extends Document {
  groupId: Types.ObjectId;

  title: string;
  description?: string;

  totalAmount: number;
  expenseDate: Date;

  payer: Types.ObjectId;
  createdBy: Types.ObjectId;

  splits: IExpenseSplit[];

  isSettled: boolean;
  settledAt: Date | null;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    groupId: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
    },

    title: { type: String, required: true },
    description: { type: String, required: false, default: "" },

    totalAmount: { type: Number, required: true },
    expenseDate: { type: Date, required: true, default: Date.now },

    payer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },

    splits: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        amount: { type: Number, required: true },
        isPaid: { type: Boolean, required: false, default: false },
        paidAt: { type: Date, required: false, default: null },
        paymentId: {
          type: Schema.Types.ObjectId,
          ref: "Payment",
          required: false,
          default: null,
        },
      },
    ],

    isSettled: { type: Boolean, required: false, default: false },
    settledAt: { type: Date, required: false, default: null },
  },
  { timestamps: true }
);

const Expense = mongoose.model<IExpense>("Expense", ExpenseSchema);
export default Expense;

/*
Expense {
  groupId: ObjectId,              // ref → Group
  title: string,                  // required
  description: string,            // optional
  totalAmount: number,            // required

  expenseDate: Date,              // required (defaults to Date.now)

  payer: ObjectId,                // ref → User
  createdBy: ObjectId,            // ref → User

  splits: [
    {
      user: ObjectId,             // ref → User
      amount: number,             // required
      isPaid: boolean,            // default: false
      paidAt: Date | null,
      paymentId: ObjectId | null  // ref → Payment (if you make one later)
    }
  ],

  isSettled: boolean,             // default: false
  settledAt: Date | null,         // auto-set when all splits paid

  createdAt: Date,
  updatedAt: Date
}

*/
