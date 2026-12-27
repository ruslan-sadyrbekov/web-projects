import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

beforeEach(() => {
  jest.useFakeTimers("modern");
  jest.setSystemTime(new Date(2026, 0, 1, 13, 5, 9));
});

afterEach(() => {
  jest.useRealTimers();
});

test.each([
  ["decimal", "It is 13:5 o'clock and 9 seconds past"],
  ["binary", "It is 00001101:00000101 o'clock and 00001001 seconds past"],
  ["hexadecimal", "It is D:5 o'clock and 9 seconds past"],
  ["bcd", "It is 0001 0011:0000 0101 and 0000 1001 seconds past"]
])("displays %s time", (format, expected) => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Funny Clock" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Choose format:"), { target: { value: format } });
  expect(screen.getByText(expected)).toBeInTheDocument();
});

test("ticks through midnight", () => {
  jest.setSystemTime(new Date(2026, 0, 1, 23, 59, 59));
  render(<App />);
  expect(screen.getByText("It is 23:59 o'clock and 59 seconds past")).toBeInTheDocument();
  act(() => jest.advanceTimersByTime(1000));
  expect(screen.getByText("It is 0:0 o'clock and 0 seconds past")).toHaveAttribute("datetime", "00:00:00");
});

test("switches formats immediately and clears the interval on unmount", () => {
  const { unmount } = render(<App />);
  expect(jest.getTimerCount()).toBe(1);
  fireEvent.change(screen.getByLabelText("Choose format:"), { target: { value: "bcd" } });
  act(() => jest.advanceTimersByTime(1000));
  expect(screen.getByText("It is 0001 0011:0000 0101 and 0001 0000 seconds past")).toBeInTheDocument();
  expect(jest.getTimerCount()).toBe(1);
  unmount();
  expect(jest.getTimerCount()).toBe(0);
});
