import { RobotLoader } from "@/components/mascot/robot-loader";

/** Switching sections keeps the sidebar; only the content area shows the robot. */
export default function ExtraLoading() {
  return <RobotLoader size="inline" />;
}
