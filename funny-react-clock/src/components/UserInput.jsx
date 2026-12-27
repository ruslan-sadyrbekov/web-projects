function UserInput({ format, onFormatChange }) {
  return (
    <div>
      <label htmlFor="format">Choose format: </label>

      <select
        id="format"
        value={format}
        onChange={(event) => onFormatChange(event.target.value)}
      >
        <option value="decimal">Decimal</option>
        <option value="binary">Binary</option>
        <option value="hexadecimal">Hexadecimal</option>
        <option value="bcd">BCD</option>
      </select>
    </div>
  );
}

export default UserInput;
