import InputField from "./InputField";

// Campo de busca com botão para limpar. Usado na lista de chamados e no Kanban.
export default function CampoBusca({ label = "Buscar", value, onChange, placeholder, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <InputField
        label={label}
        type="search"
        value={value}
        placeholder={placeholder}
        maxLength={100}
        className="pr-8"
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          aria-label="Limpar busca"
          onClick={() => onChange("")}
          className="absolute bottom-2 right-2 rounded px-1 text-gray-500 hover:text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          ×
        </button>
      )}
    </div>
  );
}
