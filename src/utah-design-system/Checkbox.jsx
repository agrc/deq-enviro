import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { CheckIcon } from 'lucide-react';
import PropTypes from 'prop-types';
import { useId } from 'react';
import { twJoin } from 'tailwind-merge';

export default function Checkbox({
  id,
  name,
  label,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
}) {
  const generatedId = useId();
  const resolvedId = id || generatedId;
  const labelId = `${resolvedId}-label`;

  return (
    <div className="my-1 flex items-center">
      <div className="group inline-flex items-center">
        <div
          className={twJoin(
            'rounded-full p-1',
            !disabled &&
              'group-active:bg-primary/10 group-hover:bg-primary/10 group-focus:bg-primary/10',
          )}
        >
          <RadixCheckbox.Root
            id={resolvedId}
            name={name}
            checked={checked}
            defaultChecked={defaultChecked}
            onCheckedChange={onCheckedChange}
            disabled={disabled}
            aria-labelledby={labelId}
            className={twJoin(
              'flex h-4 w-4 items-center justify-center rounded border',
              disabled
                ? 'border-slate-300 bg-slate-50 data-[state=checked]:bg-slate-300 data-[state=checked]:text-white'
                : 'border-slate-500 bg-white data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white',
            )}
          >
            <RadixCheckbox.Indicator>
              <CheckIcon className="size-4" aria-hidden="true" />
            </RadixCheckbox.Indicator>
          </RadixCheckbox.Root>
        </div>
        <label
          id={labelId}
          htmlFor={resolvedId}
          className={twJoin(
            'pl-1 leading-4',
            disabled ? 'cursor-not-allowed text-slate-300' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
      </div>
    </div>
  );
}

Checkbox.propTypes = {
  checked: PropTypes.bool,
  defaultChecked: PropTypes.bool,
  disabled: PropTypes.bool,
  id: PropTypes.string,
  label: PropTypes.string.isRequired,
  /** The name attribute of the checkbox. */
  name: PropTypes.string,
  onCheckedChange: PropTypes.func,
};
