import React from "react";
import { Check } from "lucide-react";
import "../../styles/Stepper.css";

const STEPS = [
  { id: 1, label: "Basic Information" },
  { id: 2, label: "Skills" },
  { id: 3, label: "Interests" },
  { id: 4, label: "About You" },
];

function Stepper({ currentStep }) {
  return (
    <ol className="stepper-bar">
      {STEPS.map((step, i) => {
        let status = "upcoming";
        if (i + 1 < currentStep) {
          status = "done";
        } else if (i + 1 === currentStep) {
          status = "current";
        }

        return (
          <React.Fragment key={step.id}>
            <li className={`stepper-step stepper-step--${status}`}>
              <span className="stepper-circle">
                {status === "done" ? <Check size={14} strokeWidth={3} /> : step.id}
              </span>
              <span className="stepper-label">{step.label}</span>
            </li>
            {i < STEPS.length - 1 && (
              <li
                className={`stepper-connector ${
                  i + 2 <= currentStep ? "stepper-connector--filled" : ""
                }`}
                aria-hidden="true"
              />
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
}

export default Stepper;