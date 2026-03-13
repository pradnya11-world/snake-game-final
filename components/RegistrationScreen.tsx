import React, { useState } from 'react';

interface RegistrationScreenProps {
  onSubmit: (name: string) => void;
}

interface InputFieldProps {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
  error?: string;
  isTouched: boolean;
}

const InputField: React.FC<InputFieldProps> = ({
  id,
  label,
  type,
  value,
  onChange,
  onBlur,
  error,
  isTouched,
}) => {
  const showError = isTouched && !!error;

  return (
    <div className="relative mb-8">
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder=" "
        className={`block w-full px-3 py-3 text-lg text-white bg-transparent border-0 border-b-2 ${
          showError ? 'border-red-500' : 'border-slate-500'
        } focus:outline-none focus:ring-0 ${
          showError ? 'focus:border-red-500' : 'focus:border-violet-500'
        } peer`}
      />
      <label
        htmlFor={id}
        className={`absolute text-lg ${
          showError ? 'text-red-400' : 'text-slate-400'
        } duration-300 transform -translate-y-8 scale-75 top-3 origin-[0]
          peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0
          peer-focus:scale-75 peer-focus:-translate-y-8`}
      >
        {label}
      </label>
      {showError && (
        <p className="absolute -bottom-6 left-0 text-sm text-red-400 animate-pulse">
          {error}
        </p>
      )}
    </div>
  );
};

const RegistrationScreen: React.FC<RegistrationScreenProps> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);

  const error = !name.trim() ? 'Name is required' : '';
  const isFormValid = !error;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      setTouched(true);
      return;
    }

    // ✅ DIRECTLY START GAME
    onSubmit(name.trim());
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-800/60 p-8 rounded-2xl shadow-2xl">
        <h2 className="text-4xl font-bold text-center mb-8 text-violet-300">
          Player Registration
        </h2>

        <form onSubmit={handleSubmit} noValidate>
          <InputField
            id="name"
            label="Full Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            error={error}
            isTouched={touched}
          />

          <button
            type="submit"
            className="w-full mt-6 bg-violet-600 text-white font-bold py-3 rounded-lg text-lg hover:bg-violet-500 transition"
          >
            Submit & Continue
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegistrationScreen;
