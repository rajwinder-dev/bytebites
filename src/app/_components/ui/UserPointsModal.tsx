"use client";
import { useState } from "react";
import { IoDiamond } from "react-icons/io5";
import { PrimaryButton, SecondaryButton } from "./Buttons";
import { useModal } from "./Modal";
import { claimDemoCredits } from "@/app/_actions/userActions";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

const purchaseOptions = [
  { points: 25, cost: 50 },
  { points: 50, cost: 100 },
  { points: 75, cost: 150 },
  { points: 200, cost: 200 },
];

interface Props {
  totalPoints: number | null;
}

function UserPointsModal({ totalPoints }: Props) {
  const { closeModal } = useModal();
  const queryClient = useQueryClient();
  const [claiming, setClaiming] = useState(false);

  async function handleDemoCredits() {
    setClaiming(true);
    try {
      const res = await claimDemoCredits(25);
      await queryClient.invalidateQueries({ queryKey: ["userData"] });
      toast.success(`Added +25 demo credits! Balance: ${res.userPoints}`);
      closeModal();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to add demo credits",
      );
    } finally {
      setClaiming(false);
    }
  }

  return (
    <form
      className="flex max-w-[420px] flex-col gap-4"
      action="/api/checkout_sessions"
      method="POST"
    >
      <h2 className="text-xl font-semibold">
        {totalPoints
          ? `You currently have ${totalPoints} AI Credits`
          : "You are out of credits — Top up below"}
      </h2>
      <p className="text-sm text-stone-500 dark:text-stone-400">
        Purchase credits with Stripe or claim instant demo credits to test AI
        recipe generation.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <ul className="flex flex-wrap rounded-xl border border-stone-200 px-4 py-2 dark:border-stone-700">
          {purchaseOptions.map((item, i) => (
            <li key={item.cost} className="w-full">
              <input
                id={`id-${i}`}
                type="radio"
                value={item.points}
                defaultChecked={!i}
                name="points"
                className="peer hidden"
              />
              <label
                htmlFor={`id-${i}`}
                className="flex w-full cursor-pointer items-center justify-between rounded py-2.5 text-sm font-medium transition-all peer-checked:font-semibold peer-checked:text-primary"
              >
                <div className="flex items-center gap-2">
                  {item.points}
                  <IoDiamond className="text-primary" />
                </div>
                ₹{item.cost}
              </label>
            </li>
          ))}
        </ul>

        <div className="flex flex-col justify-center gap-3">
          <PrimaryButton type="submit">Stripe Checkout</PrimaryButton>
          <button
            type="button"
            onClick={handleDemoCredits}
            disabled={claiming}
            className="rounded-lg border border-orange-300 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-700 transition hover:bg-orange-100 disabled:opacity-50 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300"
          >
            {claiming ? "Adding..." : "+25 Free Demo Credits"}
          </button>
          <SecondaryButton type="button" onClick={closeModal}>
            Cancel
          </SecondaryButton>
        </div>
      </div>

      <p className="text-center text-xs text-stone-500 dark:text-stone-400">
        Credits are used for AI recipe &amp; image generation.
      </p>
    </form>
  );
}

export default UserPointsModal;
