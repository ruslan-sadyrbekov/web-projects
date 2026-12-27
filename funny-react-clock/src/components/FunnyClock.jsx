import { useEffect, useState } from "react";
import UserInput from "./UserInput";
import TimeOutput from "./TimeOutput";

function FunnyClock() {
  const [format, setFormat] = useState("decimal");
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <main className="clock">
      <h1>Funny Clock</h1>
      <UserInput format={format} onFormatChange={setFormat} />
      <TimeOutput format={format} currentTime={currentTime} />
    </main>
  );
}

export default FunnyClock;
