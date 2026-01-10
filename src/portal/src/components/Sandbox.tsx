import { useEffect } from "react";
import { useGetMeQuery } from "../store";

export default function Sandbox() {
  const { data, error, isError, isSuccess } = useGetMeQuery(undefined);

  useEffect(() => {
    if (isError) {
      console.error(error);
    }

    if (isSuccess) {
      console.log(data);
    }
  }, [data, error, isError, isSuccess]);

  return <></>;
}
