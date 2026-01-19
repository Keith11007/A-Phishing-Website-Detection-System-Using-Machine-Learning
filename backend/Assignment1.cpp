section .data
    prompt db "Enter a number: ", 0
    even_msg db "The number is EVEN", 10, 0
    odd_msg db "The number is ODD", 10, 0

section .bss
    num resb 20        ; buffer to store input

section .text
    global _start

_start:

; -------- DISPLAY PROMPT --------
    mov rax, 1              ; syscall: write
    mov rdi, 1              ; file descriptor: stdout
    mov rsi, prompt         ; address of message
    mov rdx, 16             ; length of message
    syscall

; -------- READ USER INPUT --------
    mov rax, 0              ; syscall: read
    mov rdi, 0              ; file descriptor: stdin
    mov rsi, num            ; input buffer
    mov rdx, 20             ; max bytes
    syscall

; -------- CONVERT ASCII TO INTEGER --------
; ASCII '0' = 48 → subtract 48
    mov rbx, num            ; get first character
    movzx rcx, byte [rbx]   ; move ASCII char → rcx
    sub rcx, 48             ; convert ASCII digit to int

; -------- CHECK EVEN OR ODD --------
    mov rax, rcx
    and rax, 1              ; check lowest bit
    cmp rax, 0
    je print_even           ; if bit = 0 → EVEN

print_odd:
    mov rax, 1
    mov rdi, 1
    mov rsi, odd_msg
    mov rdx, 16
    syscall
    jmp exit

print_even:
    mov rax, 1
    mov rdi, 1
    mov rsi, even_msg
    mov rdx, 18
    syscall

exit:
    mov rax, 60             ; syscall: exit
    xor rdi, rdi
    syscall
