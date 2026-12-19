function write(level: 'info' | 'error', message: string, context?: Record<string, unknown>) {
    const record = JSON.stringify({ timestamp: new Date().toISOString(), level, message, ...context }) + '\n';
    (level === 'error' ? process.stderr : process.stdout).write(record);
}

export const logger = {
    info: (message: string, context?: Record<string, unknown>) => write('info', message, context),
    error: (message: string) => write('error', message),
};
