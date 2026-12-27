function toBinary(number) {
  return number.toString(2).padStart(8, "0");
}

function toHexadecimal(number) {
  return number.toString(16).toUpperCase();
}

function toBCD(number) {
  return number
    .toString()
    .padStart(2, "0")
    .split("")
    .map((digit) => Number(digit).toString(2).padStart(4, "0"))
    .join(" ");
}

function formatTime(format, currentTime) {
  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();

  if (format === "binary") {
    return `It is ${toBinary(hours)}:${toBinary(minutes)} o'clock and ${toBinary(seconds)} seconds past`;
  } else if (format === "hexadecimal") {
    return `It is ${toHexadecimal(hours)}:${toHexadecimal(minutes)} o'clock and ${toHexadecimal(seconds)} seconds past`;
  } else if (format === "bcd") {
    return `It is ${toBCD(hours)}:${toBCD(minutes)} and ${toBCD(seconds)} seconds past`;
  }

  return `It is ${hours}:${minutes} o'clock and ${seconds} seconds past`;
}

function TimeOutput({ format, currentTime }) {
  const dateTime = [currentTime.getHours(), currentTime.getMinutes(), currentTime.getSeconds()]
    .map(number => String(number).padStart(2, "0")).join(":");

  return <time dateTime={dateTime}>{formatTime(format, currentTime)}</time>;
}

export default TimeOutput;
