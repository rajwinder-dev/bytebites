"use client";
import { useSession } from "next-auth/react";
import { PrimaryButton } from "../ui/Buttons";
import Input from "../ui/Input";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { updateUser } from "@/app/_actions/userActions";
import { UpdateProfileForm } from "../../_types/FormData";
import toast from "react-hot-toast";
import useUserData from "@/app/_hooks/useUserData";
function UpdateAccount() {
  const { data, update } = useSession();
  const { userData } = useUserData();
  const { register, handleSubmit, reset, watch } = useForm<UpdateProfileForm>();
  const [username, file] = watch(["username", "file"]);
  const isDisabled =
    username === data?.user?.name && (!file || file.length === 0);

  const { mutate: handleUpdate } = useMutation({
    mutationFn: (userData: UpdateProfileForm) => updateUser(userData),
    onSuccess: async () => {
      await update();
      toast.success("Account has been updated ");
      reset();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  if (!data) return null;
  const { id } = data?.user as {
    id: string;
    name: string;
    email: string;
  };
  function handleFormSubmit(data: UpdateProfileForm) {
    const formObject = { ...data, id: Number(id) };
    handleUpdate(formObject);
  }
  return (
    <form
      className="grid-cols-[0.3fr_1fr] items-center gap-4 py-8 sm:grid"
      onSubmit={handleSubmit((data) => handleFormSubmit(data))}
    >
      <label className="mb-2 inline-block text-sm font-medium text-stone-700 dark:text-stone-300 sm:mb-0">
        Email Address:
      </label>
      <Input
        type="text"
        className="mb-4 w-full p-2 sm:mb-0"
        placeHolder="Email Address"
        disabled={true}
        defaultValue={userData?.email}
      />
      <label className="mb-2 inline-block text-sm font-medium text-stone-700 dark:text-stone-300 sm:mb-0">
        Full Name:
      </label>
      <Input
        type="text"
        className="mb-4 w-full p-2 sm:mb-0"
        placeHolder="Your full name"
        defaultValue={userData?.username}
        {...register("username", { required: true })}
      />
      <label className="mb-2 inline-block text-sm font-medium text-stone-700 dark:text-stone-300 sm:mb-0">
        Avatar:
      </label>
      <Input
        type="file"
        className="mb-4 w-full p-1.5 text-sm file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary/15 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/25 dark:file:bg-primary/20 dark:file:text-accent sm:mb-0"
        placeHolder="Choose an avatar image"
        {...register("file")}
      />
      <div className="col-span-2 flex gap-4 justify-self-end">
        <PrimaryButton type="submit" disabled={isDisabled}>
          Update account
        </PrimaryButton>
      </div>
    </form>
  );
}

export default UpdateAccount;
