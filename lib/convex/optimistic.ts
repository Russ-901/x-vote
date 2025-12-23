/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from "react";
import { useMutation } from "convex/react";

type OptimisticOptions<T> = {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
};

export function optimisticMutation<T = any>(
  mutationFn: any,
  args: any,
  options?: OptimisticOptions<T>
): Promise<T> {
  return new Promise((resolve, reject) => {
    mutationFn(args)
      .then((result: T) => {
        options?.onSuccess?.(result);
        resolve(result);
      })
      .catch((error: Error) => {
        options?.onError?.(error);
        reject(error);
      });
  });
}