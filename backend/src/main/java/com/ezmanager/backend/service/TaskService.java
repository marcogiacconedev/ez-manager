package com.ezmanager.backend.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.ezmanager.backend.dto.CreateTaskRequest;
import com.ezmanager.backend.dto.TaskResponse;
import com.ezmanager.backend.dto.UpdateTaskRequest;
import com.ezmanager.backend.model.Task;
import com.ezmanager.backend.repository.TaskRepository;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public Page<TaskResponse> getTasksByUserId(UUID userId, int page, int size, LocalDate date, LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null) {
            Pageable pageable = PageRequest.of(page, size, Sort.by("date").ascending());
            return taskRepository.findByUserIdAndDateBetween(userId, startDate, endDate, pageable).map(TaskResponse::new);
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by("date").descending());
        if (date != null) {
            return taskRepository.findByUserIdAndDate(userId, date, pageable).map(TaskResponse::new);
        }
        return taskRepository.findByUserId(userId, pageable).map(TaskResponse::new);
    }

    public TaskResponse getTaskById(UUID taskId, UUID userId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task non trovata"));
        if (!task.getUserId().equals(userId)) {
            throw new RuntimeException("Non autorizzato!");
        }
        return new TaskResponse(task);
    }

    public TaskResponse createTask(CreateTaskRequest dto, UUID userId) {
        Task task = new Task();

        task.setUserId(userId);
        task.setName(dto.getName());
        task.setDescription(dto.getDescription());
        task.setDate(dto.getDate());
        // wholeDay default false se omesso, perché il model lo richiede non-null
        task.setWholeDay(dto.getWholeDay() != null ? dto.getWholeDay() : false);
        // validazione della priority
        if (dto.getPriority() > 3) {
            task.setPriority(3);
        } else if (dto.getPriority() < 1) {
            task.setPriority(1);
        } else {
            task.setPriority(dto.getPriority());
        }
        task.setSubtaskOf(dto.getSubtaskOf());
        task.setTime(dto.getWholeDay() == Boolean.TRUE ? null : dto.getTime());
        task.setCreatedAt(LocalDateTime.now());
        task.setCompletedAt(dto.getCompletedAt());

        return new TaskResponse(taskRepository.save(task));
    }

    public List<String> getActiveDates(UUID userId, int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return taskRepository.findActiveDatesByUserIdBetween(userId, start, end)
            .stream()
            .map(LocalDate::toString)
            .collect(Collectors.toList());
    }

    public void deleteTask(UUID taskId, UUID userId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task non trovata"));

        if (!task.getUserId().equals(userId)) {
            throw new RuntimeException("Non autorizzato");
        }

        taskRepository.deleteById(taskId);
    }

    public TaskResponse updateTask(UUID taskId, UpdateTaskRequest dto, UUID userId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task non trovata"));

        if (!task.getUserId().equals(userId)) {
            new RuntimeException("Non autorizzato");
        }

        task.setName(dto.getName());
        task.setDescription(dto.getDescription());
        task.setDate(dto.getDate());
        task.setWholeDay(dto.getWholeDay());
        task.setPriority(dto.getPriority());
        task.setSubtaskOf(dto.getSubtaskOf());
        task.setTime(dto.getWholeDay() == Boolean.TRUE ? null : dto.getTime());
        task.setCompletedAt(dto.getCompletedAt());

        return new TaskResponse(taskRepository.save(task));
    }
}
