/**
 * Type declarations for libreoffice-convert package
 * Since @types/libreoffice-convert doesn't exist, we define types here
 */

declare module 'libreoffice-convert' {
  /**
   * Convert a document buffer to a different format using LibreOffice
   * @param document - Buffer containing the input document
   * @param format - Target format extension (e.g., 'pdf')
   * @param undefined - Unused parameter
   * @param callback - Callback function with error and result buffer
   */
  function convert(
    document: Buffer,
    format: string,
    undefined: undefined,
    callback: (error: Error | null, result: Buffer) => void
  ): void;

  export default convert;
}
