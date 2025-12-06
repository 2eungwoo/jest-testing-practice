import "reflect-metadata";
import { describe, expect, it } from "@jest/globals";
import { NotFoundException } from "@nestjs/common";
import { anything, deepEqual, instance, mock, resetCalls, verify, when } from "ts-mockito";
import { CreateUserDto, UpdateUserDto } from "../nest/user.dto";
import { User } from "../nest/user.entity";
import { UserRepository } from "../nest/user.repository";
import { UserService } from "../nest/user.service";
import { UserValidator } from "../nest/user.validator";

describe("[UserService] ts-mockito + jest", () => {

  const createdUser = new User("1", "kim", "kim@naver.com");
  const dto = new CreateUserDto("kim", "kim@naver.com");

  const mockRepository = mock<UserRepository>();
  const mockValidator = mock<UserValidator>();
  const userService = new UserService(instance(mockRepository), instance(mockValidator));

  beforeEach(() => {
    resetCalls(mockRepository);
    resetCalls(mockValidator);
  });

  test("dto를 전달하고 create user 성공", async () => {
    // when
    when(mockValidator.validateCreate(dto)).thenResolve();
    when(mockRepository.create(dto)).thenResolve(createdUser);
    const result = await userService.createUser(dto);

    // then
    verify(mockValidator.validateCreate(dto)).once();
    verify(mockRepository.create(dto)).once();
    expect(result).toEqual({
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email
    })
  })

  test("createValidator에 안맞으면 예외 발생하고 repo.create 실행 스킵", async () => {
    // given
    const invalidDto = new CreateUserDto("", "not email");

    // when
    when(mockValidator.validateCreate(invalidDto)).thenReject(new Error("name is required"));

    // then
    await expect(userService.createUser(invalidDto)).rejects.toThrow("name is required");
    verify(mockRepository.create(anything())).never();
  });


  test("service.findOne 시, 없는 유저는 NotFoundException 발생", async () => {
    // when
    when(mockRepository.findById("no-id")).thenResolve(null);

    // then
    await expect(userService.findOne("no-id")).rejects.toBeInstanceOf(NotFoundException);
    verify(mockRepository.findById("no-id")).once();
  });

  test("service.findOne 성공", async () => {
    // when
    when(mockRepository.findById(createdUser.id)).thenResolve(createdUser);

    const result = await userService.findOne(createdUser.id);

    // then
    verify(mockRepository.findById(createdUser.id)).once();
    expect(result).toEqual({
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email
    });
  });

  test("update 성공", async () => {
    // given
    const updateDto = new UpdateUserDto("kim2");
    const updatedUser = new User("1", "kim2", "kim@naver.com");

    // when
    when(mockValidator.validateUpdate("1", updateDto)).thenResolve();
    when(mockValidator.ensureExists("1")).thenResolve();
    when(mockRepository.update("1", updateDto)).thenResolve(updatedUser);

    const result = await userService.update("1", updateDto);

    // then
    verify(mockValidator.validateUpdate("1", updateDto)).once();
    verify(mockValidator.ensureExists("1")).once();
    verify(mockRepository.update("1", updateDto)).once();
    expect(result).toEqual({
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email
    });
  });

  test("update 실패: validateUpdate에서 예외 발생하면 repo.update 미호출", async () => {
    // given
    const updateDto = new UpdateUserDto("kim2");

    // when
    when(mockValidator.validateUpdate("1", updateDto)).thenReject(new Error("update invalid"));

    // then
    await expect(userService.update("1", updateDto)).rejects.toThrow("update invalid");
    verify(mockRepository.update(anything(), anything())).never();
  });

  test("remove 성공", async () => {
    // when
    when(mockValidator.ensureExists("1")).thenResolve();
    when(mockRepository.delete("1")).thenResolve(createdUser);

    const result = await userService.remove("1");

    // then
    verify(mockValidator.ensureExists("1")).once();
    verify(mockRepository.delete("1")).once();
    expect(result).toBe("1");
  });

  test("remove 실패: ensureExists에서 예외 발생하면 repo.delete 미호출", async () => {
    // when
    when(mockValidator.ensureExists("no-id")).thenReject(new Error("not found"));

    // then
    await expect(userService.remove("no-id")).rejects.toThrow("not found");
    verify(mockRepository.delete(anything())).never();
  });

});
