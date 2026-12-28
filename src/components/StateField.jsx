const NIGERIA = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"].sort();

// A list for Nigeria, free typing for every other country.
export default function StateField({ country, value, onChange, ...rest }) {
  if ((country || "").trim().toLowerCase() !== "nigeria") {
    return <input {...rest} value={value} onChange={onChange} maxLength={60} placeholder="State or region" />;
  }
  return (
    <select {...rest} value={value} onChange={onChange}>
      <option value="">Select state</option>
      {value && !NIGERIA.includes(value) && <option value={value}>{value}</option>}
      {NIGERIA.map((s) => (
        <option key={s} value={s}>{s === "Abuja" ? "FCT (Abuja)" : s}</option>
      ))}
    </select>
  );
}
