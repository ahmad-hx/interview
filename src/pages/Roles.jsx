import { useNavigate } from "react-router-dom";
import { ROLES } from "../data/roles";

export default function RoleSelect() {
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-10">
        Choose Your Interview Role
      </h1>

      {Object.entries(ROLES).map(([category, roles]) => (
        <div key={category} className="mb-12">
          <h2 className="text-xl font-semibold mb-4 text-slate-700">
            {category}
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() =>
                  navigate("/resume", {
                    state: { role: role.title },
                  })
                }
                className={`
                  bg-gradient-to-r ${role.color}
                  text-white p-6 rounded-2xl
                  shadow-lg hover:scale-105
                  transition-transform duration-300
                  text-left
                `}
              >
                <h3 className="text-lg font-semibold mb-1">
                  {role.title}
                </h3>
                <p className="text-sm opacity-90">
                  {role.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}