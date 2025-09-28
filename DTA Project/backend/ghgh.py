import os
import time

folder_to_watch = r"C:\Users\deepak\Downloads\veg\veg\sd"   # Change to your folder
processed_files = set()  # Keep track of files already processed

def process_file(file_path):
    import cv2
    import mediapipe as mp
    import numpy as np
    from collections import deque
    import csv

    mp_pose = mp.solutions.pose
    mp_drawing = mp.solutions.drawing_utils
    pose = mp_pose.Pose(min_detection_confidence=0.6, min_tracking_confidence=0.6)

    input_video = r"C:\Users\deepak\Downloads\4742661-uhd_3840_2160_25fps.mp4"
    cap = cv2.VideoCapture(input_video)

    fourcc = cv2.VideoWriter_fourcc(*'XVID')
    frame_width = int(cap.get(3))
    frame_height = int(cap.get(4))
    panel_width = 300
    out = cv2.VideoWriter(
        'pushup_output.avi',
        fourcc,
        20.0,
        (frame_width + panel_width, frame_height)
    )

    # Sliding windows for smoothing
    elbow_history, body_history, leg_history = deque(maxlen=7), deque(maxlen=7), deque(maxlen=7)

    # Counters
    pushup_count = 0
    stage = None
    valid_pushups = 0
    invalid_pushups = 0
    anomaly_log = []

    # CSV setup
    csv_file = "pushup_analysis.csv"
    csv_headers = ["Frame", "TotalPushups", "ValidPushups", "InvalidPushups", "ElbowAngle", "BodyAngle", "LegAngle", "Anomalies"]
    csv_rows = []

    def calculate_angle(a, b, c):
        a = np.array([a.x, a.y])
        b = np.array([b.x, b.y])
        c = np.array([c.x, c.y])
        ab = a - b
        cb = c - b
        dot = np.dot(ab, cb)
        mag = np.linalg.norm(ab) * np.linalg.norm(cb)
        if mag == 0:
            return 0
        return np.degrees(np.arccos(dot / mag))

    frame_idx = 0
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        frame_idx += 1

        h, w, _ = frame.shape
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = pose.process(rgb)

        analysis_text = []
        anomalies_frame = []

        if results.pose_landmarks:
            mp_drawing.draw_landmarks(frame, results.pose_landmarks, mp_pose.POSE_CONNECTIONS)
            lm = results.pose_landmarks.landmark

            # Head-to-toe visibility
            minY = min([p.y for p in lm])
            maxY = max([p.y for p in lm])
            if minY > 0.05 or maxY < 0.95:
                analysis_text.append("⚠ Body not fully visible")

            # Key joints
            LShoulder, LElbow, LWrist = lm[11], lm[13], lm[15]
            LHip, LKnee, LAnkle = lm[23], lm[25], lm[27]
            RShoulder, RElbow, RWrist = lm[12], lm[14], lm[16]
            RHip, RKnee, RAnkle = lm[24], lm[26], lm[28]

            # Angles
            left_elbow = calculate_angle(LShoulder, LElbow, LWrist)
            right_elbow = calculate_angle(RShoulder, RElbow, RWrist)
            left_body = calculate_angle(LShoulder, LHip, LKnee)
            right_body = calculate_angle(RShoulder, RHip, RKnee)
            left_leg = calculate_angle(LHip, LKnee, LAnkle)
            right_leg = calculate_angle(RHip, RKnee, RAnkle)

            elbow = (left_elbow + right_elbow) / 2
            body = (left_body + right_body) / 2
            leg = (left_leg + right_leg) / 2

            elbow_history.append(elbow)
            body_history.append(body)
            leg_history.append(leg)
            elbow_s, body_s, leg_s = np.mean(elbow_history), np.mean(body_history), np.mean(leg_history)

            # Push-up rep counter
            if elbow_s > 160 and body_s > 160:
                stage = "up"
            if elbow_s < 90 and stage == "up" and body_s > 150:
                stage = "down"
                pushup_count += 1
                if elbow_s < 90 and body_s > 160 and leg_s > 150:
                    valid_pushups += 1
                else:
                    invalid_pushups += 1

            # Classification
            if elbow_s < 95 and body_s > 160:
                analysis_text.append("✅ Good Push-up posture")
            else:
                analysis_text.append("⚠ Illegal Push-up posture")

            # Anomaly detection
            if body_s < 150:
                anomalies_frame.append("Hip not straight")
                analysis_text.append("⚠ Anomaly: Hip not straight")
            if leg_s < 150:
                anomalies_frame.append("Knees bent")
                analysis_text.append("⚠ Anomaly: Knees bent")
            if elbow_s > 175:
                anomalies_frame.append("Arms locked")
                analysis_text.append("⚠ Anomaly: Arms locked")
            if elbow_s < 40:
                anomalies_frame.append("Arms collapsed")
                analysis_text.append("⚠ Anomaly: Arms collapsed")

            anomaly_log.extend(anomalies_frame)

        # Draw panel
        panel = np.zeros((h, panel_width, 3), dtype=np.uint8) + 30
        cv2.putText(panel, "Push-up Analysis", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
        y = 80
        cv2.putText(panel, f"Total Push-ups: {pushup_count}", (20, y), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
        y += 30
        cv2.putText(panel, f"Valid: {valid_pushups}", (20, y), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
        y += 30
        cv2.putText(panel, f"Invalid: {invalid_pushups}", (20, y), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
        y += 40
        for txt in analysis_text:
            cv2.putText(panel, txt, (20, y), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1)
            y += 25

        combined = np.hstack((frame, panel))
        out.write(combined)
        cv2.imshow("Full Page Push-up Analysis", combined)
        if cv2.waitKey(10) & 0xFF == ord('q'):
            break

        # Save frame data to CSV
        csv_rows.append([frame_idx, pushup_count, valid_pushups, invalid_pushups, round(elbow_s, 2), round(body_s, 2), round(leg_s, 2), ";".join(anomalies_frame)])

    # Write CSV
    with open(csv_file, mode='w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(csv_headers)
        writer.writerows(csv_rows)

    cap.release()
    out.release()
    cv2.destroyAllWindows()

    # Final summary
    print("\n==== FINAL ANALYSIS ====")
    print(f"Total Push-ups: {pushup_count}")
    print(f"Valid Push-ups: {valid_pushups}")
    print(f"Invalid Push-ups: {invalid_pushups}")
    print("Anomalies detected:")
    for a in set(anomaly_log):
      print(" -", a)
    print(f"Processing file: {file_path}")
    # Your file processing logic here
a=False
while True:
    files = set(os.listdir(folder_to_watch))
    new_files = files - processed_files
    for file_name in new_files:
        full_path = os.path.join(folder_to_watch, file_name)
        if os.path.isfile(full_path):
            process_file(full_path)
            a=True
            break
    if a:
        break
    processed_files.update(new_files)
    time.sleep(1)  # Check every second