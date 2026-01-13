import { useEffect } from "react";
import { useGraphClient } from "../apis/GraphClientProvider";

export default function Sandbox() {
  const graphClient = useGraphClient();

  useEffect(() => {
    graphClient.getMe().subscribe(console.log);
  }, [graphClient]);

  return <></>;
}
