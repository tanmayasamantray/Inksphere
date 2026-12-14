import { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

// Desktop Microsoft Edge shows its own reveal (eye) button on password fields,
// so we skip our toggle there to avoid showing two. Mobile Edge ("EdgA/",
// "EdgiOS/") has no built-in reveal and does not match /\bEdg\//.
const isEdge =
  typeof navigator !== 'undefined' &&
  (navigator.userAgentData?.brands?.some((b) => b.brand === 'Microsoft Edge') ??
    /\bEdg\//.test(navigator.userAgent));

const PasswordInput = ({ className = 'input-field', ...props }) => {
  const [visible, setVisible] = useState(false);

  if (isEdge) {
    return <input type="password" className={className} {...props} />;
  }

  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        className={`${className} pr-11`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        onMouseDown={(e) => e.preventDefault()} // keep focus in the input
        className="absolute inset-y-0 right-0 flex items-center px-3 text-dark-400 hover:text-dark-600"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        aria-controls={props.id}
      >
        {visible ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
      </button>
    </div>
  );
};

export default PasswordInput;
