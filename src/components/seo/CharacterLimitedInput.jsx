import React from 'react';
import { Controller } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CharacterLimitedInput({
  control,
  name,
  label,
  maxLength,
  idealMin,
  rules,
  placeholder
}) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => {
        const value = field.value || '';
        const length = value.length;
        const colorClass =
          length > maxLength
            ? 'text-red-500'
            : length >= idealMin
            ? 'text-green-500'
            : 'text-gray-500';

        return (
          <div>
            <div className="flex justify-between items-center mb-2">
              <Label htmlFor={name} className="font-heading">{label}</Label>
              <span className={`font-body text-sm ${colorClass}`}>
                {length}/{maxLength}
              </span>
            </div>
            <Input
              id={name}
              {...field}
              placeholder={placeholder}
              className="font-body"
            />
            {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}